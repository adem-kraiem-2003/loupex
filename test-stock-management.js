/**
 * TEST DE GESTION DU STOCK
 * 
 * Ce script teste que le stock diminue correctement lors de la création d'une commande.
 * 
 * SCÉNARIOS TESTÉS :
 * 1. Vérifier le stock initial d'un produit
 * 2. Créer une commande pour une combinaison couleur+taille
 * 3. Vérifier que le stock a diminué
 * 4. Tester qu'une commande échoue si stock insuffisant
 */

const API_BASE = 'http://localhost:3000';

// Couleurs
const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const BLUE = '\x1b[36m';

function log(message, color = RESET) {
  console.log(`${color}${message}${RESET}`);
}

/**
 * Récupérer un produit par son ID
 */
async function getProduct(productId) {
  const response = await fetch(`${API_BASE}/api/products/${productId}`);
  if (!response.ok) {
    throw new Error(`Erreur GET product: ${response.status}`);
  }
  return response.json();
}

/**
 * Trouver le stock d'une variante spécifique
 */
function getVariantStock(product, colorHex, size) {
  if (!product.stockVariants || product.stockVariants.length === 0) {
    return { stock: product.quantity || product.stock || 0, type: 'global' };
  }
  
  const variant = product.stockVariants.find(
    v => v.colorHex === colorHex && v.size === size
  );
  
  return variant 
    ? { stock: variant.stock, type: 'variant', variant }
    : { stock: 0, type: 'variant', variant: null };
}

/**
 * Créer une commande de test
 */
async function createOrder(orderData) {
  const response = await fetch(`${API_BASE}/api/orders-v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderData),
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    return { success: false, error: data, status: response.status };
  }
  
  return { success: true, data };
}

/**
 * Test principal
 */
async function runTest() {
  log('\n====================================', BLUE);
  log('  TEST DE GESTION DU STOCK', BLUE);
  log('====================================\n', BLUE);

  try {
    // ===== ÉTAPE 1: Récupérer la liste des produits =====
    log('1️⃣  Récupération de la liste des produits...', YELLOW);
    const productsResponse = await fetch(`${API_BASE}/api/products`);
    const productsData = await productsResponse.json();
    
    if (!productsData.success || !productsData.products || productsData.products.length === 0) {
      log('❌ Aucun produit trouvé dans la base de données', RED);
      log('💡 Veuillez d\'abord créer des produits avec des variantes de stock', YELLOW);
      return;
    }
    
    // Trouver un produit avec des stockVariants
    const productWithVariants = productsData.products.find(
      p => p.stockVariants && p.stockVariants.length > 0
    );
    
    if (!productWithVariants) {
      log('❌ Aucun produit avec stockVariants trouvé', RED);
      log('💡 Veuillez créer un produit avec des variantes de stock (couleur + taille)', YELLOW);
      return;
    }
    
    log(`✅ Produit trouvé: ${productWithVariants.name}`, GREEN);
    log(`   Variantes disponibles: ${productWithVariants.stockVariants.length}`, RESET);
    
    // Afficher les variantes
    log('\n📦 Variantes de stock:', BLUE);
    productWithVariants.stockVariants.forEach(v => {
      log(`   - ${v.colorName} (${v.colorHex}) / Taille ${v.size}: ${v.stock} unités`, RESET);
    });
    
    // Choisir une variante avec du stock
    const variantWithStock = productWithVariants.stockVariants.find(v => v.stock > 0);
    
    if (!variantWithStock) {
      log('\n❌ Aucune variante avec stock > 0 trouvée', RED);
      log('💡 Veuillez ajouter du stock à au moins une variante', YELLOW);
      return;
    }
    
    log(`\n🎯 Variante sélectionnée pour le test:`, YELLOW);
    log(`   Couleur: ${variantWithStock.colorName} (${variantWithStock.colorHex})`, RESET);
    log(`   Taille: ${variantWithStock.size}`, RESET);
    log(`   Stock initial: ${variantWithStock.stock}`, RESET);
    
    const initialStock = variantWithStock.stock;
    const testQuantity = 1; // Commander 1 unité
    
    // ===== ÉTAPE 2: Créer une commande =====
    log('\n2️⃣  Création d\'une commande de test...', YELLOW);
    
    const orderData = {
      customerInfo: {
        nom: 'Test',
        prenom: 'Stock',
        telephone: '+21612345678',
        adresse: '123 Rue Test, Tunis, Tunisie',
        paiement: 'livraison'
      },
      items: [
        {
          id: productWithVariants._id,
          title: productWithVariants.name,
          price: productWithVariants.price,
          quantity: testQuantity,
          size: variantWithStock.size,
          color: `${variantWithStock.colorName}:${variantWithStock.colorHex}`,
          colorHex: variantWithStock.colorHex,
          imageUrl: productWithVariants.images?.[0] || ''
        }
      ],
      totalAmount: productWithVariants.price * testQuantity
    };
    
    const orderResult = await createOrder(orderData);
    
    if (!orderResult.success) {
      log(`❌ Erreur lors de la création de la commande:`, RED);
      log(JSON.stringify(orderResult.error, null, 2), RED);
      return;
    }
    
    log(`✅ Commande créée avec succès!`, GREEN);
    log(`   ID de commande: ${orderResult.data.orderId}`, RESET);
    
    // ===== ÉTAPE 3: Vérifier le stock après la commande =====
    log('\n3️⃣  Vérification du stock après la commande...', YELLOW);
    
    // Attendre un peu pour laisser la DB se mettre à jour
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const productAfter = await getProduct(productWithVariants._id);
    const stockAfter = getVariantStock(
      productAfter, 
      variantWithStock.colorHex, 
      variantWithStock.size
    );
    
    log(`   Stock après commande: ${stockAfter.stock}`, RESET);
    log(`   Stock attendu: ${initialStock - testQuantity}`, RESET);
    
    if (stockAfter.stock === initialStock - testQuantity) {
      log(`\n✅ TEST RÉUSSI: Le stock a été correctement décrémenté!`, GREEN);
      log(`   ${initialStock} → ${stockAfter.stock} (${testQuantity} unité commandée)`, GREEN);
    } else {
      log(`\n❌ TEST ÉCHOUÉ: Le stock n'a pas été correctement décrémenté`, RED);
      log(`   Attendu: ${initialStock - testQuantity}`, RED);
      log(`   Reçu: ${stockAfter.stock}`, RED);
    }
    
    // ===== ÉTAPE 4: Tester le stock insuffisant =====
    log('\n4️⃣  Test de commande avec stock insuffisant...', YELLOW);
    
    const oversizedOrder = {
      ...orderData,
      items: [
        {
          ...orderData.items[0],
          quantity: stockAfter.stock + 100 // Commander plus que disponible
        }
      ],
      totalAmount: productWithVariants.price * (stockAfter.stock + 100)
    };
    
    const oversizedResult = await createOrder(oversizedOrder);
    
    if (!oversizedResult.success && oversizedResult.status === 400) {
      log(`✅ Validation correcte: La commande a été refusée (stock insuffisant)`, GREEN);
      if (oversizedResult.error.details) {
        log(`   Détails: ${JSON.stringify(oversizedResult.error.details, null, 2)}`, RESET);
      }
    } else {
      log(`❌ ERREUR: La commande aurait dû être refusée`, RED);
    }
    
    log('\n====================================', BLUE);
    log('  FIN DU TEST', BLUE);
    log('====================================\n', BLUE);
    
  } catch (error) {
    log(`\n❌ ERREUR CRITIQUE:`, RED);
    log(error.message, RED);
    log(error.stack, RED);
  }
}

// Exécuter le test
runTest().catch(console.error);
