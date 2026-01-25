import { NextResponse } from 'next/server';
import clientPromise from "../../lib/mongodb";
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

// 🔧 Headers CORS pour développement
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

// Gérer les requêtes OPTIONS (preflight CORS)
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Schéma de commande
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const orderExample = {
  customerInfo: {
    nom: "",
    prenom: "",
    telephone: "",
    adresse: ""
  },
  items: [{
    id: "",
    title: "",
    price: 0,
    quantity: 0,
    size: "",
    color: "",
    imageUrl: ""
  }],
  totalAmount: 0,
  status: "confirmed",
  createdAt: new Date(),
  updatedAt: new Date()
};

export async function POST(request) {
  try {
    const body = await request.json();
    const ip = getClientIP(request);

    // 🛡️ VALIDATION SÉCURITÉ
    // ✅ CSRF désactivé car les commandes sont publiques (pas d'auth obligatoire)
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: true,
      checkCSRF: false, // ✅ Pas de CSRF pour commandes publiques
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

    // 🔐 Validation Zod - Valide la structure ET les types
    const validation = validateData(OrderCreateSchema, body);
    if (!validation.valid) {
      logSecurityEvent({
        type: 'invalid_data',
        ip,
        endpoint: '/api/orders',
        method: 'POST',
        severity: 'warning',
        details: { error: validation.error.message },
      });
      return errorResponse(
        validation.error,
        400,
        validation.error.issues || validation.error.message
      );
    }

    const validatedData = validation.data;

    // Se connecter à MongoDB
    const client = await clientPromise;
    const db = client.db('loupex');

    // Créer la commande
    const order = {
      customerInfo: validatedData.customerInfo,
      items: validatedData.items,
      totalAmount: validatedData.totalAmount,
      status: 'confirmed',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Insérer la commande dans la base de données
    const result = await db.collection('orders').insertOne(order);

    // 📋 Log succès
    logSecurityEvent({
      type: 'order_created',
      ip,
      endpoint: '/api/orders',
      method: 'POST',
      severity: 'info',
      details: { orderId: result.insertedId.toString(), amount: validatedData.totalAmount },
    });

    // ✅ Invalider le cache de la page admin/orders pour afficher la nouvelle commande
    revalidatePath('/admin/orders');

    return createdResponse(
      {
        orderId: result.insertedId,
        ...order
      },
      'Commande créée avec succès'
    );

  } catch (error) {
    logger.error('POST /api/orders failed', error, '[Orders]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || 'Erreur lors de la création de la commande'
    );
  }
}

// Obtenir toutes les commandes (pour l'admin)
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('loupex');
    
    const orders = await db.collection('orders')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(
      { success: true, data: orders },
      { headers: corsHeaders }
    );
  } catch (error) {
    logger.error('GET /api/orders failed', error, '[Orders]');
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la récupération des commandes' },
      { status: 500, headers: corsHeaders }
    );
  }
}

