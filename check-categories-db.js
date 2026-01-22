/**
 * Script pour vérifier toutes les catégories dans MongoDB
 */

const { MongoClient } = require('mongodb');

async function checkCategories() {
  const uri = process.env.MONGODB_URI || "mongodb+srv://loupexdatabase:loupex1234@clusterloupex.xp8ql.mongodb.net/?retryWrites=true&w=majority&appName=ClusterLoupex";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connecté à MongoDB\n');

    const db = client.db('loupex');
    const categories = await db.collection('categories').find({}).toArray();

    console.log(`📊 Total de ${categories.length} catégories dans la base:\n`);

    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name}`);
      console.log(`   ID: ${cat._id}`);
      console.log(`   Slug: ${cat.slug || 'N/A'}`);
      console.log(`   Parent ID: ${cat.parentId || 'null (racine)'}`);
      console.log(`   Subcategories (ancien): ${cat.subcategories ? cat.subcategories.join(', ') : 'N/A'}`);
      console.log(`   Featured: ${cat.featured || false}`);
      console.log(`   Active: ${cat.isActive !== undefined ? cat.isActive : 'N/A'}`);
      console.log('');
    });

    // Compter les catégories racines et enfants
    const rootCategories = categories.filter(c => !c.parentId || c.parentId === null);
    const childCategories = categories.filter(c => c.parentId && c.parentId !== null);

    console.log(`\n📈 Statistiques:`);
    console.log(`   Catégories racines: ${rootCategories.length}`);
    console.log(`   Sous-catégories: ${childCategories.length}`);

    if (childCategories.length > 0) {
      console.log(`\n🔗 Sous-catégories trouvées:`);
      childCategories.forEach(child => {
        const parent = categories.find(c => c._id.toString() === child.parentId);
        console.log(`   - ${child.name} (parent: ${parent ? parent.name : 'INTROUVABLE'})`);
      });
    } else {
      console.log(`\n⚠️ Aucune sous-catégorie avec parentId trouvée!`);
      console.log(`💡 Les catégories utilisent l'ancien système avec le champ 'subcategories' (tableau de noms).`);
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await client.close();
  }
}

checkCategories();
