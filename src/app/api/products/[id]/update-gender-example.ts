// API endpoint pour mettre à jour le gender d'un produit
// File: src/app/api/products/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { gender } = body;

    // Validation
    if (!['homme', 'femme', 'unisexe'].includes(gender)) {
      return NextResponse.json(
        { error: 'Gender must be "homme", "femme", or "unisexe"' },
        { status: 400 }
      );
    }

    // Mettre à jour le produit
    const product = await prisma.product.update({
      where: { id },
      data: { gender },
    });

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('❌ Error updating product gender:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// Utilisation depuis le client:
/*
const updateProductGender = async (productId: string, gender: 'homme' | 'femme' | 'unisexe') => {
  const response = await fetch(`/api/products/${productId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gender })
  });
  return response.json();
};

// Exemple:
await updateProductGender('product-123', 'homme');
*/
