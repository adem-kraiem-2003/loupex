// src/app/api/users/route.ts (ou le chemin de votre fichier d'API)

import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb"; // Assurez-vous que ce chemin est correct

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        const client = await clientPromise;
        const db = client.db("loupex");
        
        const user = await db.collection("users").findOne({ email });
        
        if (!user) {
            return NextResponse.json({ error: "Utilisateur non trouvé" }, { status: 404 });
        }

        return NextResponse.json({
            role: user.role || 'USER',
            firstName: user.firstName,
            lastName: user.lastName
        });
    } catch (error) {
        console.error("Erreur lors de la récupération des informations utilisateur via POST:", error);
        return NextResponse.json(
            { error: "Erreur lors de la récupération des informations utilisateur" },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const client = await clientPromise;
        const db = client.db("loupex");
        // Récupère tous les utilisateurs en excluant le champ 'password'
        const users = await db.collection("users").find({}, { projection: { password: 0 } }).toArray();
        
        // Retourne la liste des utilisateurs. Si aucun, retourne un tableau vide []
        return NextResponse.json(users);
    } catch (error) {
        console.error("Erreur lors de la récupération de tous les utilisateurs via GET:", error);
        return NextResponse.json(
            { error: "Erreur lors de la récupération de la liste des utilisateurs" },
            { status: 500 }
        );
    }
}