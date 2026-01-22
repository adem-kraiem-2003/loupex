/**
 * Script pour créer les sous-catégories manquantes
 * Ce script utilise l'API categories-v2 pour créer:
 * - Chaussures Homme (sous Chaussures)
 * - Chaussures Femme (sous Chaussures)
 * - Vetements Homme (sous Vetements)
 * - Vetements Femme (sous Vetements)
 */

const BASE_URL = 'http://localhost:3000';

async function createSubcategories() {
  try {
    console.log('🚀 Création des sous-catégories...\n');

    // Étape 1: Récupérer les catégories existantes
    console.log('📂 Récupération des catégories existantes...');
    const categoriesResponse = await fetch(`${BASE_URL}/api/categories-v2?all=true`);
    const categoriesData = await categoriesResponse.json();

    if (!categoriesData.success) {
      throw new Error('Impossible de récupérer les catégories');
    }

    const categories = categoriesData.data;
    console.log(`✅ ${categories.length} catégories trouvées\n`);

    // Trouver les IDs des catégories parentes
    const chaussuresParent = categories.find(c => c.name === 'Chaussures');
    const vetementsParent = categories.find(c => c.name === 'Vetements');

    if (!chaussuresParent) {
      console.log('❌ Catégorie "Chaussures" non trouvée');
      return;
    }
    if (!vetementsParent) {
      console.log('❌ Catégorie "Vetements" non trouvée');
      return;
    }

    console.log(`📌 Chaussures ID: ${chaussuresParent._id}`);
    console.log(`📌 Vetements ID: ${vetementsParent._id}\n`);

    // Sous-catégories à créer
    const subcategoriesToCreate = [
      {
        name: 'Chaussures Homme',
        parentId: chaussuresParent._id,
        description: 'Chaussures pour homme',
        slug: 'chaussures-homme',
        isActive: true,
        featured: false,
        order: 1
      },
      {
        name: 'Chaussures Femme',
        parentId: chaussuresParent._id,
        description: 'Chaussures pour femme',
        slug: 'chaussures-femme',
        isActive: true,
        featured: false,
        order: 2
      },
      {
        name: 'Vetements Homme',
        parentId: vetementsParent._id,
        description: 'Vêtements pour homme',
        slug: 'vetements-homme',
        isActive: true,
        featured: false,
        order: 1
      },
      {
        name: 'Vetements Femme',
        parentId: vetementsParent._id,
        description: 'Vêtements pour femme',
        slug: 'vetements-femme',
        isActive: true,
        featured: false,
        order: 2
      }
    ];

    // Créer chaque sous-catégorie
    for (const subcategory of subcategoriesToCreate) {
      console.log(`📝 Création de "${subcategory.name}"...`);
      
      // Vérifier si elle existe déjà
      const existing = categories.find(c => c.name === subcategory.name);
      if (existing) {
        console.log(`   ⚠️ "${subcategory.name}" existe déjà (ID: ${existing._id})`);
        
        // Mettre à jour si nécessaire pour ajouter le parentId
        if (!existing.parentId && subcategory.parentId) {
          console.log(`   🔄 Mise à jour du parentId...`);
          const updateResponse = await fetch(`${BASE_URL}/api/categories-v2/${existing._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              parentId: subcategory.parentId,
              slug: subcategory.slug,
              description: subcategory.description
            })
          });
          
          const updateData = await updateResponse.json();
          if (updateData.success) {
            console.log(`   ✅ Mise à jour réussie!`);
          } else {
            console.log(`   ❌ Erreur: ${updateData.error}`);
          }
        }
        continue;
      }

      // Créer la sous-catégorie
      const response = await fetch(`${BASE_URL}/api/categories-v2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subcategory)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log(`   ✅ Créée avec succès! (ID: ${data.data._id})`);
      } else {
        console.log(`   ❌ Erreur: ${data.error}`);
      }
    }

    console.log('\n✅ Processus terminé!');
    console.log('\n🔍 Vérification finale...');
    
    // Vérifier le résultat
    const finalResponse = await fetch(`${BASE_URL}/api/categories-v2?all=true&tree=true`);
    const finalData = await finalResponse.json();
    
    console.log('\n📊 Structure finale:');
    finalData.data.forEach(cat => {
      console.log(`\n📁 ${cat.name} (${cat.children?.length || 0} enfant(s))`);
      if (cat.children && cat.children.length > 0) {
        cat.children.forEach(child => {
          console.log(`   └─ ${child.name}`);
        });
      }
    });

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error('💡 Assurez-vous que le serveur Next.js est en cours d\'exécution (npm run dev)');
  }
}

createSubcategories();
