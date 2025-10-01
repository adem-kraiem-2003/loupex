// Script pour diagnostiquer la structure des produits
fetch('/api/products?limit=1')
  .then(response => response.json())
  .then(data => {
    console.log('=== STRUCTURE DES DONNÉES ===');
    console.log('Succès:', data.success);
    console.log('Nombre de produits:', data.data.length);
    
    if (data.data.length > 0) {
      const product = data.data[0];
      console.log('\n=== PREMIER PRODUIT ===');
      console.log('ID:', product._id);
      console.log('Nom:', product.name);
      console.log('Prix:', product.price);
      console.log('Catégorie:', product.category);
      
      console.log('\n=== CHAMPS DE STOCK ===');
      console.log('inStock (champ):', product.inStock);
      console.log('quantity (champ):', product.quantity);
      console.log('stock (champ):', product.stock);
      
      console.log('\n=== TOUS LES CHAMPS ===');
      Object.keys(product).forEach(key => {
        console.log(`${key}:`, product[key]);
      });
      
      console.log('\n=== TEST LOGIQUE STOCK ===');
      console.log('product.inStock:', product.inStock);
      console.log('product.quantity:', product.quantity);
      console.log('product.quantity > 0:', product.quantity > 0);
      console.log('inStock && quantity > 0:', product.inStock && product.quantity > 0);
    }
  })
  .catch(error => {
    console.error('Erreur:', error);
  });
