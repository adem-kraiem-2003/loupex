import { NextResponse } from 'next/server';
import clientPromise from "../../lib/mongodb";
import { ObjectId } from 'mongodb';

// Modèle de commande
export const OrderModel = {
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
    const { customerInfo, items, totalAmount } = body;

    // Validation des données
    if (!customerInfo || !items || !totalAmount) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      );
    }

    // Se connecter à MongoDB
    const client = await clientPromise;
    const db = client.db('loupex');

    // Créer la commande
    const order = {
      customerInfo,
      items,
      totalAmount,
      status: 'confirmed',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Insérer la commande dans la base de données
    const result = await db.collection('orders').insertOne(order);

    return NextResponse.json({
      message: 'Commande créée avec succès',
      orderId: result.insertedId,
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la commande' },
      { status: 500 }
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

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commandes' },
      { status: 500 }
    );
  }
}

