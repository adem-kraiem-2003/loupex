# Guide d'implémentation des Slugs pour URLs SEO-friendly

## 📋 Vue d'ensemble

Transformation de `/product?id=507f1f77bcf86cd799439011` 
en `/product/nike-air-max-270-noir`

## 🎯 Avantages

- ✅ **SEO** : URLs descriptives, meilleures pour le référencement
- ✅ **UX** : Lisibles, partageables, mémorables
- ✅ **Sécurité** : Cache les IDs MongoDB internes
- ✅ **Performance** : Index MongoDB sur le slug

## 🔧 Étapes d'implémentation

### 1. Ajouter le champ `slug` dans MongoDB

```javascript
// Script: scripts/add-slugs-to-products.js
import clientPromise from "../src/app/lib/mongodb.js";

function generateSlug(productName) {
  return productName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Retirer accents
    .replace(/[^a-z0-9\s-]/g, "") // Garder lettres, chiffres, espaces, tirets
    .trim()
    .replace(/\s+/g, "-") // Espaces -> tirets
    .replace(/-+/g, "-"); // Tirets multiples -> un seul
}

async function addSlugsToProducts() {
  const client = await clientPromise;
  const db = client.db("loupex");
  const products = await db.collection("products").find({}).toArray();

  let updated = 0;
  for (const product of products) {
    let baseSlug = generateSlug(product.name);
    let slug = baseSlug;
    let counter = 1;

    // Vérifier l'unicité
    while (await db.collection("products").findOne({ slug, _id: { $ne: product._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    await db.collection("products").updateOne(
      { _id: product._id },
      { $set: { slug, updatedAt: new Date() } }
    );
    updated++;
    console.log(`✅ ${product.name} -> ${slug}`);
  }

  // Créer l'index unique
  await db.collection("products").createIndex({ slug: 1 }, { unique: true });
  
  console.log(`\n✅ ${updated} produits mis à jour`);
  console.log("✅ Index unique créé sur 'slug'");
  process.exit(0);
}

addSlugsToProducts().catch(console.error);
```

### 2. Modifier l'API pour supporter les slugs

```typescript
// src/app/api/products/[identifier]/route.ts
export async function GET(request: Request, { params }: { params: { identifier: string } }) {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    const { identifier } = params;

    let product;

    // Tenter de trouver par slug d'abord
    product = await db.collection("products").findOne({ slug: identifier });

    // Fallback: chercher par ID si le slug ne fonctionne pas
    if (!product && ObjectId.isValid(identifier)) {
      product = await db.collection("products").findOne({ _id: new ObjectId(identifier) });
    }

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Produit non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
```

### 3. Mettre à jour le routage Next.js

Créer: `src/app/product/[slug]/page.tsx`

```typescript
'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useParams } from 'next/navigation';
// ... autres imports

function SingleProductContent() {
  const params = useParams();
  const slug = params.slug as string; // Au lieu de useSearchParams

  // Remplacer productId par slug partout
  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet(API_ROUTES.PRODUCTS.GET_BY_ID(slug));
      // ... reste du code
    } catch (error) {
      logger.error('Fetch product failed', error, '[Product]');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  // ... reste du code identique
}
```

### 4. Mettre à jour les liens dans tout le site

```typescript
// Avant
<Link href={`/product?id=${product._id}`}>

// Après
<Link href={`/product/${product.slug}`}>
```

### 5. Générer automatiquement les slugs lors de la création

```typescript
// src/app/api/products/route.ts - POST
export async function POST(request: Request) {
  // ... validation

  const slug = await generateUniqueSlug(db, validatedData.name);

  const product = {
    ...validatedData,
    slug,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  await db.collection("products").insertOne(product);
  // ...
}

async function generateUniqueSlug(db, productName) {
  const baseSlug = productName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  let slug = baseSlug;
  let counter = 1;

  while (await db.collection("products").findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}
```

## 📊 Ordre d'exécution

1. ✅ Exécuter le script `add-slugs-to-products.js`
2. ✅ Modifier l'API pour supporter les slugs
3. ✅ Créer la nouvelle page `product/[slug]/page.tsx`
4. ✅ Mettre à jour tous les liens dans le site
5. ✅ Rediriger l'ancienne route (optionnel, rétrocompatibilité)
6. ✅ Tester et vérifier

## 🔄 Rétrocompatibilité (optionnel)

Garder `/product?id=xxx` fonctionnel avec une redirection :

```typescript
// src/middleware.ts
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/product' && search.includes('id=')) {
    const id = new URLSearchParams(search).get('id');
    // Récupérer le slug depuis la DB et rediriger
    // Ou faire une redirection temporaire vers /product/[id]
  }
}
```

## 🎯 Résultat final

```
Avant : /product?id=507f1f77bcf86cd799439011
Après  : /product/nike-air-max-270-noir
```
