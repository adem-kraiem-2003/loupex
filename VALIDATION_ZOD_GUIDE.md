# Backend Validation avec Zod - Guide d'Intégration

## Installation ✅

```bash
npm install zod
```

## Fichiers Créés

### 1. `/src/lib/validations-zod.ts`
- Contient tous les schémas Zod pour chaque entité
- Schemas disponibles:
  - `ProductCreateSchema`, `ProductUpdateSchema`
  - `CategoryCreateSchema`, `CategoryUpdateSchema`
  - `OrderCreateSchema`, `CustomerInfoSchema`
  - `SubcategoryCreateSchema`, `SubcategoryUpdateSchema`
  - `FileUploadSchema`
  - `PaginationSchema`

### 2. `/src/lib/api-validation.ts`
- Helpers pour valider les requêtes API
- Fonctions de réponse standardisées
- Vérification des permissions
- Functions principales:
  - `validateRequest()` - Valide une requête complète
  - `validateData()` - Valide des données contre un schéma
  - `successResponse()`, `errorResponse()`, etc.
  - `checkRole()` - Vérif des permissions

### 3. `/src/app/api/test-validation/route.js`
- Exemple complet d'intégration
- Montre POST, PUT, DELETE, GET avec validation

---

## Utilisation Rapide

### Pattern Basique

```typescript
import { validateData } from '@/lib/api-validation';
import { ProductCreateSchema } from '@/lib/validations-zod';

export async function POST(request) {
  try {
    const body = await request.json();

    // Valider avec Zod
    const validation = validateData(ProductCreateSchema, body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const productData = validation.data;
    // ... continuer avec DB

  } catch (error) {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
```

### Avec Response Helpers

```typescript
import {
  errorResponse,
  successResponse,
  createdResponse,
} from '@/lib/api-validation';
import { validateData } from '@/lib/validations-zod';

export async function POST(request) {
  const body = await request.json();

  // Valider
  const validation = validateData(ProductCreateSchema, body);
  if (!validation.valid) {
    return errorResponse(validation.error, 400);
  }

  // Créer...
  // const result = await db.collection("products").insertOne(validation.data);

  return createdResponse(result, 'Produit créé');
}
```

---

## Schémas Disponibles

### ProductCreateSchema
```typescript
{
  name: string (3-200 chars),
  description: string (10-5000 chars),
  price: number (positive),
  originalPrice?: number,
  category: string (required),
  subcategory?: string,
  brand?: string,
  size?: string[],
  color?: string[],
  stock: number (≥0),
  sku?: string,
  featured?: boolean,
  discount?: number (0-100),
}
```

### CategoryCreateSchema
```typescript
{
  name: string (2-100 chars),
  slug?: string,
  description?: string,
  image?: URL,
  featured?: boolean,
}
```

### OrderCreateSchema
```typescript
{
  customerInfo: {
    nom: string,
    prenom: string,
    email: string,
    telephone: string,
    adresse: string,
    codePostal?: string,
    ville?: string,
    pays?: string,
  },
  items: OrderItem[],
  totalAmount: number,
  notes?: string,
}
```

---

## Intégration dans les Routes Existantes

### Avant (Validation manuelle)

```javascript
export async function POST(request) {
  const body = await request.json();
  
  const name = (body.name || '').trim();
  if (!name || name.length < 3) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }
  
  if (name.length > 200) {
    return NextResponse.json({ error: 'Name too long' }, { status: 400 });
  }
  
  // ... plus 50 lignes de validation...
}
```

### Après (Avec Zod)

```typescript
import { ProductCreateSchema, validateData } from '@/lib/validations-zod';
import { errorResponse, createdResponse } from '@/lib/api-validation';

export async function POST(request) {
  const body = await request.json();
  
  const validation = validateData(ProductCreateSchema, body);
  if (!validation.valid) {
    return errorResponse(validation.error, 400);
  }
  
  // validation.data est déjà typé et validé!
  // ... continuer...
}
```

---

## Checklist d'Intégration

- [ ] `/api/products` - Remplacer POST/PUT avec Zod
- [ ] `/api/categories` - Ajouter validation POST/PUT
- [ ] `/api/orders` - Valider les commandes
- [ ] `/api/upload` - Valider les fichiers
- [ ] `/api/subcategories` - Ajouter validation
- [ ] Ajouter permission checks sur les endpoints admin
- [ ] Remplacer tous les `console.log` par logger
- [ ] Tester: `npm run build` sans erreurs

---

## Avantages

✅ **Type-safe** - TypeScript génère les types automatiquement  
✅ **Validation centralisée** - Un seul endroit pour changer les règles  
✅ **Messages d'erreur clairs** - Messages localisés et précis  
✅ **Runtime validation** - Protège contre les données malformées  
✅ **Réponses uniformes** - Format standard pour succès/erreur  
✅ **Permission checks** - Intégré dans le middleware  

---

## Exemples Complets

### Créer un Produit

```bash
POST /api/products
Content-Type: application/json

{
  "name": "Nike Air Max",
  "description": "Les meilleures chaussures de sport...",
  "price": 129.99,
  "originalPrice": 149.99,
  "category": "chaussures",
  "subcategory": "sport",
  "brand": "Nike",
  "size": ["39", "40", "41", "42"],
  "color": ["noir", "blanc", "bleu"],
  "stock": 50,
  "discount": 13
}
```

### Réponse Succès (201)

```json
{
  "success": true,
  "message": "Produit créé avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Nike Air Max",
    ...
  },
  "timestamp": "2025-11-23T10:30:00Z"
}
```

### Réponse Erreur (400)

```json
{
  "success": false,
  "error": "Validation échouée",
  "message": "Le nom doit contenir au moins 3 caractères",
  "timestamp": "2025-11-23T10:30:00Z"
}
```

---

## Tips Pro

1. **Parsez les query params aussi**:
```typescript
const pageValidation = validateData(
  z.object({ page: z.number().int().positive() }),
  { page: parseInt(searchParams.get('page') || '1') }
);
```

2. **Créez des sous-schemas réutilisables**:
```typescript
const AddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  // ...
});

const UserSchema = z.object({
  name: z.string(),
  address: AddressSchema,
});
```

3. **Utilisez `.refine()` pour des validations complexes**:
```typescript
export const ProductUpdateSchema = ProductCreateSchema.partial().refine(
  (data) => {
    if (data.originalPrice && data.price > data.originalPrice) {
      return false; // Prix doit être < originalPrice
    }
    return true;
  },
  { message: 'Le prix doit être inférieur au prix original' }
);
```

4. **Loguez les erreurs de validation pour debug**:
```typescript
if (!validation.valid) {
  console.error('Validation error:', {
    field: validation.error,
    received: body,
  });
  return errorResponse(validation.error, 400);
}
```

---

## Tests

```bash
# Test de validation (créer un fichier test-validation.test.ts)
npm run test

# Tester une route avec curl
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","description":"Test desc","price":99.99,"category":"test","stock":1}'
```

---

## Next Steps

1. ✅ Installer Zod  
2. ✅ Créer schemas  
3. ✅ Créer API validation helpers  
4. ⏳ Intégrer dans `/api/products`  
5. ⏳ Intégrer dans `/api/categories`  
6. ⏳ Intégrer dans `/api/orders`  
7. ⏳ Ajouter permission checks
8. ⏳ Remplacer console.log par logger
9. ⏳ Tester build: `npm run build`

