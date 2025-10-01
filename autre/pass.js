require('dotenv').config({path: '../.env'});
const bcrypt = require('bcryptjs');

async function diagnostic() {
  console.log('\n=== DIAGNOSTIC COMPLET DU .env ===\n');
  
  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const firstName = process.env.SUPER_ADMIN_FIRSTNAME;
  const lastName = process.env.SUPER_ADMIN_LASTNAME;
  
  console.log('1. VARIABLES LUS DEPUIS .env:');
  console.log('   Email:', email);
  console.log('   Password (brut):', password);
  console.log('   FirstName:', firstName);
  console.log('   LastName:', lastName);
  console.log('');
  
  console.log('2. ANALYSE DU HASH:');
  if (!password) {
    console.log('   ❌ ERREUR: Password est undefined ou null!');
    console.log('   Vérifiez que SUPER_ADMIN_PASSWORD existe dans votre .env');
    return;
  }
  
  console.log('   Longueur:', password.length, 'caractères');
  console.log('   Premier caractère:', password[0], '(code:', password.charCodeAt(0), ')');
  console.log('   Dernier caractère:', password[password.length - 1], '(code:', password.charCodeAt(password.length - 1), ')');
  console.log('   Commence par $2a$ ?', password.startsWith('$2a$'));
  console.log('   Commence par $2b$ ?', password.startsWith('$2b$'));
  console.log('   Premiers 10 caractères:', password.substring(0, 10));
  console.log('   Derniers 10 caractères:', password.substring(password.length - 10));
  console.log('');
  
  // Vérifier s'il y a des caractères invisibles
  console.log('3. RECHERCHE DE CARACTÈRES INVISIBLES:');
  let hasInvisible = false;
  for (let i = 0; i < password.length; i++) {
    const code = password.charCodeAt(i);
    if (code < 32 || code === 127) {
      console.log(`   ❌ Caractère invisible trouvé à la position ${i}: code ${code}`);
      hasInvisible = true;
    }
  }
  if (!hasInvisible) {
    console.log('   ✅ Aucun caractère invisible détecté');
  }
  console.log('');
  
  // Nettoyer le hash
  const cleanedPassword = password.trim();
  console.log('4. APRÈS NETTOYAGE (trim):');
  console.log('   Longueur après trim:', cleanedPassword.length);
  console.log('   Hash nettoyé:', cleanedPassword);
  console.log('');
  
  // Générer un nouveau hash pour comparaison
  console.log('5. GÉNÉRATION D\'UN NOUVEAU HASH:');
  const testPassword = 'SuperAdmin2025!';
  const newHash = await bcrypt.hash(testPassword, 10);
  console.log('   Nouveau hash généré:', newHash);
  console.log('   Longueur du nouveau hash:', newHash.length);
  console.log('');
  
  // Tester le hash du .env
  console.log('6. TEST DU HASH DEPUIS .env:');
  try {
    const isValid = await bcrypt.compare(testPassword, cleanedPassword);
    console.log('   Test avec "SuperAdmin2025!" :', isValid ? '✅ VALIDE' : '❌ INVALIDE');
    
    if (!isValid) {
      // Essayer sans nettoyer
      const isValidRaw = await bcrypt.compare(testPassword, password);
      console.log('   Test sans trim:', isValidRaw ? '✅ VALIDE' : '❌ INVALIDE');
    }
  } catch (error) {
    console.log('   ❌ ERREUR lors de la comparaison:', error.message);
  }
  console.log('');
  
  // Tester le nouveau hash
  console.log('7. TEST DU NOUVEAU HASH GÉNÉRÉ:');
  try {
    const isValidNew = await bcrypt.compare(testPassword, newHash);
    console.log('   Test avec "SuperAdmin2025!" :', isValidNew ? '✅ VALIDE' : '❌ INVALIDE');
  } catch (error) {
    console.log('   ❌ ERREUR:', error.message);
  }
  console.log('');
  
  console.log('=== FIN DU DIAGNOSTIC ===');
  console.log('');
  console.log('RECOMMANDATION:');
  console.log('Si le hash du .env est invalide, copiez ce nouveau hash dans votre .env:');
  console.log('');
  console.log('SUPER_ADMIN_PASSWORD=' + newHash);
  console.log('');
}

diagnostic().catch(console.error);