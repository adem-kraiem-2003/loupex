import { NextResponse } from 'next/server';
import clientPromise from "../../lib/mongodb";
import { ObjectId } from "mongodb";
import { logger } from "../../lib/logger";
import {
  validateSecurityMiddleware,
  getClientIP,
  logSecurityEvent,
} from "../../lib/security-middleware";
import { 
  OrderCreateSchema, 
  validateData 
} from "../../lib/validations-zod";
import { 
  errorResponse, 
  createdResponse 
} from "../../lib/api-validation";
import { revalidatePath } from "next/cache";

// ============================================================================
// ORDERS API V2 - Avec gestion du stock par variante
// ============================================================================

// Headers CORS
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * POST - Créer une commande avec vérification et décrémentation atomique du stock
 */
export async function POST(request) {
  const client = await clientPromise;
  const session = client.startSession();
  
  try {
    const body = await request.json();
    const ip = getClientIP(request);

    // Validation sécurité
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: true,
      checkCSRF: false, // Commandes publiques
      checkRateLimit: true,
      rateLimit: 'api',
      logAttempts: true,
    });

    if (!securityCheck.valid) {
      return errorResponse(
        securityCheck.error,
        securityCheck.statusCode || 400,
        securityCheck.details
      );
    }

    // ✅ Normaliser les items avant validation (ajouter valeurs par défaut)
    if (body.items && Array.isArray(body.items)) {
      body.items = body.items.map(item => ({
        ...item,
        size: item.size || 'standard',
        color: item.color || 'standard',
      }));
    }

    // Validation Zod
    const validation = validateData(OrderCreateSchema, body);
    if (!validation.valid) {
      // Log pour debug
      logger.warn('Order validation failed', { 
        error: validation.error,
        body: JSON.stringify(body, null, 2)
      }, '[Orders]');
      
      logSecurityEvent({
        type: 'invalid_data',
        ip,
        endpoint: '/api/orders-v2',
        method: 'POST',
        severity: 'warning',
        details: { 
          error: validation.error,
          bodyKeys: Object.keys(body || {})
        },
      });
      return errorResponse(
        'Validation échouée',
        400,
        validation.error
      );
    }

    const validatedData = validation.data;
    const db = client.db('loupex');

    // =========================================================================
    // TRANSACTION - Vérification et décrémentation atomique du stock
    // =========================================================================
    
    let order = null;
    
    await session.withTransaction(async () => {
      // Étape 1: Vérifier la disponibilité de chaque article
      const stockErrors = [];
      const stockUpdates = [];

      for (const item of validatedData.items) {
        const product = await db.collection('products').findOne(
          { _id: new ObjectId(item.id) },
          { session }
        );

        if (!product) {
          stockErrors.push({
            productId: item.id,
            title: item.title,
            error: 'Produit introuvable'
          });
          continue;
        }

        // Extraire le code hex de la couleur (format "Nom:Hex" ou juste "Hex")
        const colorHex = item.colorHex || extractColorHex(item.color);
        
        // Vérifier le stock par variante
        if (product.stockVariants && product.stockVariants.length > 0) {
          const variant = product.stockVariants.find(
            v => v.colorHex === colorHex && v.size === item.size
          );

          if (!variant) {
            stockErrors.push({
              productId: item.id,
              title: item.title,
              size: item.size,
              color: item.color,
              error: 'Variante non trouvée'
            });
            continue;
          }

          if (variant.stock < item.quantity) {
            stockErrors.push({
              productId: item.id,
              title: item.title,
              size: item.size,
              color: item.color,
              requested: item.quantity,
              available: variant.stock,
              error: 'Stock insuffisant'
            });
            continue;
          }

          // Préparer la mise à jour du stock
          stockUpdates.push({
            productId: item.id,
            colorHex,
            size: item.size,
            quantity: item.quantity
          });
        } else {
          // Fallback: stock global
          if (product.quantity < item.quantity && product.stock < item.quantity) {
            stockErrors.push({
              productId: item.id,
              title: item.title,
              requested: item.quantity,
              available: product.quantity || product.stock || 0,
              error: 'Stock insuffisant'
            });
            continue;
          }

          stockUpdates.push({
            productId: item.id,
            quantity: item.quantity,
            useGlobalStock: true
          });
        }
      }

      // Si erreurs de stock, annuler la transaction
      if (stockErrors.length > 0) {
        throw new StockError('Certains articles ne sont plus disponibles', stockErrors);
      }

      // Étape 2: Décrémenter le stock pour chaque article
      for (const update of stockUpdates) {
        // Récupérer le produit pour gérer les valeurs non-numériques
        const product = await db.collection('products').findOne(
          { _id: new ObjectId(update.productId) },
          { session }
        );

        if (!product) continue;

        // Convertir les valeurs en nombres si nécessaire
        const currentQuantity = typeof product.quantity === 'string' 
          ? parseInt(product.quantity, 10) || 0 
          : (product.quantity || 0);
        const currentStock = typeof product.stock === 'string' 
          ? parseInt(product.stock, 10) || 0 
          : (product.stock || 0);

        if (update.useGlobalStock) {
          // Décrémentation stock global (avec $set pour éviter erreur $inc sur string)
          await db.collection('products').updateOne(
            { _id: new ObjectId(update.productId) },
            {
              $set: { 
                quantity: Math.max(0, currentQuantity - update.quantity),
                stock: Math.max(0, currentStock - update.quantity),
                updatedAt: new Date()
              }
            },
            { session }
          );
        } else {
          // Décrémentation stock par variante
          const variantIndex = product.stockVariants?.findIndex(
            v => v.colorHex === update.colorHex && v.size === update.size
          );

          if (variantIndex !== -1 && product.stockVariants) {
            const currentVariantStock = product.stockVariants[variantIndex].stock || 0;
            
            await db.collection('products').updateOne(
              { _id: new ObjectId(update.productId) },
              {
                $set: { 
                  [`stockVariants.${variantIndex}.stock`]: Math.max(0, currentVariantStock - update.quantity),
                  quantity: Math.max(0, currentQuantity - update.quantity),
                  stock: Math.max(0, currentStock - update.quantity),
                  updatedAt: new Date()
                }
              },
              { session }
            );
          }
        }
      }

      // Étape 3: Créer la commande
      const orderNumber = generateOrderNumber();
      
      order = {
        orderNumber,
        customerInfo: validatedData.customerInfo,
        items: validatedData.items.map(item => ({
          ...item,
          productId: item.id,
          productName: item.title
        })),
        totalAmount: validatedData.totalAmount,
        status: 'pending', // ✅ Statut initial: en attente de confirmation
        stockDecremented: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await db.collection('orders').insertOne(order, { session });
      order._id = result.insertedId;
    });

    await session.endSession();

    // Log succès
    logSecurityEvent({
      type: 'order_created',
      ip,
      endpoint: '/api/orders-v2',
      method: 'POST',
      severity: 'info',
      details: { 
        orderId: order._id.toString(), 
        orderNumber: order.orderNumber,
        amount: validatedData.totalAmount,
        itemCount: validatedData.items.length
      },
    });

    // Invalider le cache
    revalidatePath('/admin/orders');
    revalidatePath('/admin/products');

    return createdResponse(
      {
        orderId: order._id,
        orderNumber: order.orderNumber,
        ...order
      },
      'Commande créée avec succès'
    );

  } catch (error) {
    await session.endSession();

    // Erreur de stock personnalisée
    if (error instanceof StockError) {
      logger.warn('Order stock validation failed', error.details, '[Orders]');
      return NextResponse.json({
        error: 'Stock insuffisant',
        message: error.message,
        stockErrors: error.details
      }, { status: 409, headers: corsHeaders });
    }

    logger.error('POST /api/orders-v2 failed', error, '[Orders]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || 'Erreur lors de la création de la commande'
    );
  }
}

/**
 * GET - Récupérer les commandes
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit')) || 50;
    const page = parseInt(searchParams.get('page')) || 1;

    const client = await clientPromise;
    const db = client.db('loupex');

    const filter = {};
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const [orders, totalCount] = await Promise.all([
      db.collection('orders')
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('orders').countDocuments(filter)
    ]);

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        limit
      }
    }, { headers: corsHeaders });

  } catch (error) {
    logger.error('GET /api/orders-v2 failed', error, '[Orders]');
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commandes' },
      { status: 500, headers: corsHeaders }
    );
  }
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Génère un numéro de commande unique
 */
function generateOrderNumber() {
  const date = new Date();
  const prefix = 'LPX';
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  return `${prefix}-${year}${month}${day}-${random}`;
}

/**
 * Extrait le code hex d'une chaîne de couleur
 * Format attendu: "Nom:Hex" ou juste "Hex"
 */
function extractColorHex(colorString) {
  if (!colorString) return null;
  
  if (colorString.includes(':')) {
    return colorString.split(':')[1];
  }
  
  if (colorString.startsWith('#')) {
    return colorString;
  }
  
  return colorString;
}

/**
 * Erreur de stock personnalisée
 */
class StockError extends Error {
  constructor(message, details) {
    super(message);
    this.name = 'StockError';
    this.details = details;
  }
}
