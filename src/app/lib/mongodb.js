import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const options = {
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 30000, // 🔧 FIX: 30s au lieu de 5s pour production
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  connectTimeoutMS: 30000, // 🔧 FIX: Timeout de connexion initiale
  retryWrites: true, // 🔧 FIX: Retry automatique des écritures
  retryReads: true, // 🔧 FIX: Retry automatique des lectures
};

let client;
let clientPromise;

if (!process.env.MONGODB_URI) {
  throw new Error("Veuillez ajouter MONGODB_URI dans votre fichier .env.local");
}

if (process.env.NODE_ENV === "development") {
  // En développement, utiliser une variable globale pour éviter de multiples connexions
  // @ts-ignore - globalThis doesn't have _mongoClientPromise type
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    // @ts-ignore
    global._mongoClientPromise = client.connect();
  }
  // @ts-ignore
  clientPromise = global._mongoClientPromise;
} else {
  // En production, créer une nouvelle connexion
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// Fonction helper pour obtenir la base de données
export const getDatabase = async () => {
  const client = await clientPromise;
  return client.db("loupex");
};

// Fonction helper pour fermer la connexion (utile pour les tests)
export const closeConnection = async () => {
  if (client) {
    await client.close();
  }
};

// Export le clientPromise avec type explicite
export default clientPromise;
