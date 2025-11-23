# 🚀 Guide d'Utilisation - Composants et Utilitaires de Sécurité XSS

## 📚 Table des Matières
1. [Utilisation du Hook de Validation](#hook-validation)
2. [Utilisation de SafeHTMLDisplay](#safe-html)
3. [Utilisation des Utilitaires Sanitize](#sanitize)
4. [Utilisation du Middleware Validation](#validation-middleware)
5. [Exemples Complets](#exemples)

---

## 1. Hook de Validation de Formulaire

### `useProductFormValidation()`

Hook React pour valider les données de formulaire en temps réel.

#### Import
```typescript
import { useProductFormValidation, ValidationErrorDisplay } from '@/app/components/ProductFormValidation';
```

#### Usage Basique
```typescript
'use client';

import { useProductFormValidation } from '@/app/components/ProductFormValidation';

export default function MyProductForm() {
  const {
    validation,
    validateName,
    validateDescription,
    validatePrice,
    validateCategory,
    validateAll
  } = useProductFormValidation();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: ''
  });

  const handleNameChange = (value: string) => {
    setFormData(prev => ({ ...prev, name: value }));
    validateName(value);
  };

  return (
    <form>
      <input
        value={formData.name}
        onChange={(e) => handleNameChange(e.target.value)}
        placeholder="Nom du produit"
      />
      
      {/* Afficher les erreurs */}
      {validation.name.errors.length > 0 && (
        <ValidationErrorDisplay errors={validation.name.errors} field="Nom" />
      )}
    </form>
  );
}
```

#### Méthodes Disponibles

```typescript
// Valider un champ spécifique
validateName(name: string) -> boolean
validateDescription(description: string) -> boolean
validatePrice(price: number) -> boolean
validateCategory(category: string) -> boolean

// Valider tous les champs
validateAll(data: {
  name: string;
  description: string;
  price: number;
  category: string;
}) -> boolean
```

#### Structure de Validation
```typescript
validation = {
  name: {
    valid: boolean,
    errors: string[]
  },
  description: {
    valid: boolean,
    errors: string[]
  },
  price: {
    valid: boolean,
    errors: string[]
  },
  category: {
    valid: boolean,
    errors: string[]
  }
}
```

---

## 2. Composant SafeHTMLDisplay

### Affichage sûr de contenu HTML

#### Import
```typescript
import SafeHTMLDisplay from '@/app/components/SafeHTMLDisplay';
```

#### Usage de Base
```typescript
<SafeHTMLDisplay 
  html="<p>Contenu <strong>sûr</strong></p>"
  className="text-gray-800"
/>
```

#### Props
```typescript
interface SafeHTMLDisplayProps {
  html?: string;              // HTML à afficher (sera sanitizé)
  className?: string;         // Classes Tailwind CSS
  as?: 'div' | 'p' | 'article' | 'section';  // Élément wrapper
}
```

#### Exemple: Afficher une Description de Produit
```typescript
import SafeHTMLDisplay from '@/app/components/SafeHTMLDisplay';

export function ProductDescription({ product }) {
  return (
    <article className="mt-6">
      <h2 className="text-xl font-bold mb-4">Description</h2>
      <SafeHTMLDisplay 
        html={product.description}
        as="section"
        className="prose prose-sm text-gray-700 line-clamp-6"
      />
    </article>
  );
}
```

#### Tags et Attributs Autorisés
- **Tags:** `b`, `i`, `strong`, `em`, `p`, `br`, `ul`, `ol`, `li`, `h1-h6`, `a`
- **Attributs:** `href`, `title`, `target`, `rel`, `class`

#### Ce qui est BLOQUÉ
```
❌ <script>
❌ <iframe>
❌ <embed>
❌ <object>
❌ on* attributes (onclick, onerror, etc.)
❌ javascript: protocol
❌ Toute autre balise non-whitelistée
```

---

## 3. Utilitaires de Sanitization

### `sanitize.ts` - Utilitaires

#### Import
```typescript
import {
  sanitizeHTML,
  sanitizeText,
  validateAndSanitizeDescription,
  validateAndSanitizeName,
  validateAndSanitizeURL,
  encodeHTML
} from '@/lib/sanitize';
```

#### `sanitizeHTML()`
Nettoie le HTML dangereux tout en gardant les balises sûres.

```typescript
const dirty = '<p>Text</p><script>alert(1)</script>';
const clean = sanitizeHTML(dirty);
// Result: '<p>Text</p>'
```

#### `sanitizeText()`
Nettoie le texte brut en supprimant les caractères de contrôle.

```typescript
const text = 'Bonjour\x00\x01Monde';
const clean = sanitizeText(text);
// Result: 'BonjourMonde'
```

#### `validateAndSanitizeDescription()`
Valide et nettoie une description avec règles métier.

```typescript
const result = validateAndSanitizeDescription(userInput);

if (result.valid) {
  saveToDatabase(result.sanitized);
} else {
  console.log(result.errors); // ['Description too long', 'Contains suspicious content']
}
```

#### `validateAndSanitizeName()`
Valide et nettoie un nom de produit.

```typescript
const result = validateAndSanitizeName(userInput);
// Checks:
// - Length >= 3 && <= 200
// - No suspicious characters
// - No unescaped HTML
```

#### `validateAndSanitizeURL()`
Valide et nettoie une URL.

```typescript
const result = validateAndSanitizeURL(imageUrl);

if (result.valid) {
  loadImage(result.sanitized);
} else {
  console.log(result.errors);
}
```

---

## 4. Middleware de Validation Backend

### `validation.ts` - Middleware

#### Import
```typescript
import {
  validateProductData,
  validateCategoryData,
  validateUserData,
  validatePassword
} from '@/lib/validation';
```

#### Utilisation dans une API Route

```typescript
// /src/app/api/products/route.ts
import { validateProductData } from '@/lib/validation';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Valider les données
    const validation = validateProductData(body);

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Données invalides', details: validation.errors },
        { status: 400 }
      );
    }

    // Utiliser les données sanitizées
    const sanitized = validation.sanitized;
    const product = await db.collection('products').insertOne(sanitized);

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
```

#### `validateProductData()`
```typescript
// Retourne:
{
  valid: boolean,
  errors: Array<{
    field: string,
    message: string
  }>,
  sanitized: {
    name: string,
    description: string,
    price: number,
    category: string,
    // ... autres champs
  }
}
```

#### `validateCategoryData()`
```typescript
const validation = validateCategoryData(categoryData);

// Checks:
// - name: length 2-100, no scripts
// - description: optional, max 1000 chars
// - image: valid URL format
// - subcategories: array of strings
```

#### `validateUserData()`
```typescript
const validation = validateUserData(userData);

// Checks:
// - email: valid format
// - password: min 6 chars
// - firstName: optional, string
// - lastName: optional, string
```

---

## 5. Exemples Complets

### Exemple 1: Formulaire Produit Sécurisé

```typescript
'use client';

import React, { useState } from 'react';
import {
  useProductFormValidation,
  ValidationErrorDisplay,
  SecureProductForm
} from '@/app/components/ProductFormValidation';

export default function AdminProductPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        const error = await response.json();
        alert(`Erreur: ${error.error}`);
      }
    } catch (error) {
      alert('Erreur de connexion');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Ajouter un Produit</h1>

      {success && (
        <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded mb-4">
          ✅ Produit créé avec succès!
        </div>
      )}

      <SecureProductForm 
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
}
```

### Exemple 2: Afficher une Description Produit

```typescript
'use client';

import SafeHTMLDisplay from '@/app/components/SafeHTMLDisplay';

interface ProductProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
  };
}

export default function ProductDetail({ product }: ProductProps) {
  return (
    <article className="max-w-4xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
      <p className="text-2xl text-blue-600 font-bold mb-6">
        {product.price.toFixed(2)} TND
      </p>

      <section className="prose prose-lg max-w-none">
        <h2>Description</h2>
        <SafeHTMLDisplay 
          html={product.description}
          className="text-gray-700"
        />
      </section>
    </article>
  );
}
```

### Exemple 3: Créer une API sécurisée

```typescript
// /src/app/api/categories/route.ts
'use client';

import { NextResponse } from 'next/server';
import { validateCategoryData } from '@/lib/validation';
import clientPromise from '@/lib/mongodb';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Valider et nettoyer les données
    const validation = validateCategoryData(body);

    if (!validation.valid) {
      return NextResponse.json(
        { 
          error: 'Données invalides',
          details: validation.errors 
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('loupex');

    // Insérer les données sanitizées
    const result = await db.collection('categories').insertOne(
      validation.sanitized
    );

    return NextResponse.json({
      success: true,
      id: result.insertedId
    }, { status: 201 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
```

---

## 🔒 Checklist de Sécurité pour les Développeurs

Avant de créer un nouveau formulaire ou API endpoint:

- [ ] Utiliser `useProductFormValidation` pour les formulaires produits
- [ ] Utiliser `validateProductData` côté backend
- [ ] Utiliser `SafeHTMLDisplay` pour afficher du HTML utilisateur
- [ ] Vérifier que les données sensibles sont sanitizées
- [ ] Tester avec des vecteurs XSS courants
- [ ] Ajouter des tests unitaires
- [ ] Documenter les validations appliquées

---

## 📞 Support

Pour des questions ou problèmes:
1. Consultez la [XSS_PREVENTION_REPORT.md](./XSS_PREVENTION_REPORT.md)
2. Vérifiez les tests: `npm run xss-test`
3. Vérifiez les erreurs de sanitization dans la console

---

**Dernière mise à jour:** 23 Novembre 2025
