import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import clientPromise from "../../../lib/mongodb"
import { logger } from "../../../lib/logger"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, password, firstName, lastName } = body

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email et mot de passe requis" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db("loupex")
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await db.collection("users").findOne({ email })

    if (existingUser) {
      return NextResponse.json(
        { message: "Cet email est déjà utilisé" },
        { status: 400 }
      )
    }

    // Hashage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10)

    // Création de l'utilisateur
    const result = await db.collection("users").insertOne({
      email,
      password: hashedPassword,  // Utiliser 'password' au lieu de 'hashedPassword' pour être cohérent
      firstName,
      lastName,
      role: 'USER',
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const user = await db.collection("users").findOne({ _id: result.insertedId })

    if (!user) {
      return NextResponse.json(
        { message: "Erreur lors de la création du compte" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Utilisateur créé avec succès",
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
      },
      { status: 201 }
    )
  } catch (error) {
    logger.error('Registration error', error, '[Auth]')
    return NextResponse.json(
      { message: "Erreur lors de la création du compte" },
      { status: 500 }
    )
  }
}