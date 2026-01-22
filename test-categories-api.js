/**
 * Script de test pour vérifier l'API categories-v2
 * Usage: node test-categories-api.js
 */

async function testCategoriesAPI() {
  try {
    console.log('🔍 Test de l\'API categories-v2...\n');
    
    // Test 1: Récupérer toutes les catégories en mode arbre
    console.log('📂 Test 1: GET /api/categories-v2?all=true&tree=true');
    const response = await fetch('http://localhost:3000/api/categories-v2?all=true&tree=true');
    const data = await response.json();
    
    console.log('✅ Réponse reçue:');
    console.log('Success:', data.success);
    console.log('Format:', data.meta?.format);
    console.log('Total categories:', data.meta?.totalCategories);
    console.log('\n📊 Structure des données:');
    console.log(JSON.stringify(data.data, null, 2));
    
    // Vérifier si les enfants sont présents
    if (data.data && Array.isArray(data.data)) {
      console.log('\n🔍 Analyse des catégories:');
      data.data.forEach((cat, index) => {
        console.log(`\n${index + 1}. ${cat.name} (ID: ${cat._id})`);
        console.log(`   - Parent: ${cat.parentId || 'Aucun (racine)'}`);
        console.log(`   - Enfants: ${cat.children ? cat.children.length : 0}`);
        if (cat.children && cat.children.length > 0) {
          cat.children.forEach((child, childIndex) => {
            console.log(`     ${childIndex + 1}. └─ ${child.name} (ID: ${child._id})`);
          });
        }
      });
    }
    
    // Test 2: Récupérer toutes les catégories en mode plat
    console.log('\n\n📂 Test 2: GET /api/categories-v2?all=true (mode plat)');
    const response2 = await fetch('http://localhost:3000/api/categories-v2?all=true');
    const data2 = await response2.json();
    
    console.log('✅ Réponse reçue:');
    console.log('Success:', data2.success);
    console.log('Format:', data2.meta?.format);
    console.log('Total categories:', data2.data?.length);
    
    if (data2.data && Array.isArray(data2.data)) {
      console.log('\n📋 Liste des catégories:');
      data2.data.forEach((cat, index) => {
        const parentInfo = cat.parentId ? ` (Enfant de ${cat.parentId})` : ' (Racine)';
        console.log(`${index + 1}. ${cat.name}${parentInfo}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.error('💡 Assurez-vous que le serveur Next.js est en cours d\'exécution (npm run dev)');
  }
}

// Exécuter le test
testCategoriesAPI();
