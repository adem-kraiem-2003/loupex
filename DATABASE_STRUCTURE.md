# Structure de Base de Données - LOUPEX E-commerce

## 📊 Diagramme de Classes Complet

```mermaid
classDiagram
    %% Classes principales
    class User {
        +ObjectId _id
        +String email
        +String password
        +String firstName
        +String lastName
        +String phone
        +Address[] addresses
        +String role
        +Boolean isActive
        +Boolean emailVerified
        +Date createdAt
        +Date updatedAt
        +login()
        +register()
        +updateProfile()
        +verifyEmail()
    }

    class Product {
        +ObjectId _id
        +String name
        +String description
        +Number basePrice
        +String category
        +String subcategory
        +String brand
        +String[] images
        +ProductVariant[] variants
        +String sku
        +Boolean featured
        +String[] tags
        +Number rating
        +Number reviewsCount
        +String seoTitle
        +String seoDescription
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
        +calculateDiscount()
        +updateStock()
        +addVariant()
        +getAvailableVariants()
    }

    class ProductVariant {
        +String sku
        +String size
        +String color
        +Number price
        +Number originalPrice
        +Number quantity
        +String[] images
        +Boolean inStock
        +calculateDiscount()
        +updateStock()
    }

    class Category {
        +ObjectId _id
        +String name
        +String slug
        +String description
        +String image
        +ObjectId parentId
        +Number level
        +String path
        +Number productCount
        +Boolean featured
        +Number order
        +Boolean isActive
        +String seoTitle
        +String seoDescription
        +Date createdAt
        +Date updatedAt
        +addSubcategory()
        +updateProductCount()
        +getFullPath()
    }

    class Cart {
        +ObjectId _id
        +ObjectId userId
        +String sessionId
        +CartItem[] items
        +Number totalAmount
        +Date createdAt
        +Date updatedAt
        +addItem()
        +removeItem()
        +updateQuantity()
        +clear()
        +calculateTotal()
    }

    class CartItem {
        +ObjectId productId
        +String variantSku
        +Number quantity
        +Number price
        +String size
        +String color
        +String productName
        +String image
        +calculateSubtotal()
    }

    class Order {
        +ObjectId _id
        +String orderNumber
        +ObjectId userId
        +String customerEmail
        +String customerPhone
        +OrderItem[] items
        +Number subtotal
        +Number shippingCost
        +Number taxAmount
        +Number discountAmount
        +Number totalAmount
        +String status
        +String paymentStatus
        +String paymentMethod
        +Address shippingAddress
        +Address billingAddress
        +String trackingNumber
        +OrderDates dates
        +Date createdAt
        +Date updatedAt
        +calculateTotal()
        +updateStatus()
        +addTracking()
        +sendConfirmation()
    }

    class OrderItem {
        +ObjectId productId
        +String variantSku
        +String productName
        +Number quantity
        +Number price
        +String size
        +String color
        +String image
        +Number subtotal
        +calculateSubtotal()
    }

    class OrderDates {
        +Date ordered
        +Date confirmed
        +Date shipped
        +Date delivered
        +Date cancelled
    }

    class Address {
        +ObjectId _id
        +String firstName
        +String lastName
        +String company
        +String street
        +String street2
        +String city
        +String state
        +String postalCode
        +String country
        +String phone
        +String type
        +Boolean isDefault
        +validate()
        +format()
    }

    class Review {
        +ObjectId _id
        +ObjectId userId
        +ObjectId productId
        +String variantSku
        +Number rating
        +String title
        +String comment
        +String[] images
        +Boolean verified
        +Boolean recommended
        +Number helpfulCount
        +Number notHelpfulCount
        +String status
        +Date createdAt
        +Date updatedAt
        +markHelpful()
        +moderate()
    }

    class Upload {
        +ObjectId _id
        +String fileName
        +String originalName
        +String url
        +String path
        +String mimeType
        +Number size
        +String uploadedBy
        +String category
        +Object metadata
        +Date createdAt
        +delete()
        +generateThumbnail()
    }

    class Coupon {
        +ObjectId _id
        +String code
        +String type
        +Number value
        +Number minAmount
        +Number maxDiscount
        +Number usageLimit
        +Number usedCount
        +Date startDate
        +Date endDate
        +String[] applicableCategories
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
        +validate()
        +calculateDiscount()
    }

    class Newsletter {
        +ObjectId _id
        +String email
        +String firstName
        +String lastName
        +Boolean isActive
        +String[] preferences
        +Date subscribedAt
        +Date unsubscribedAt
        +subscribe()
        +unsubscribe()
    }

    class Inventory {
        +ObjectId _id
        +ObjectId productId
        +String variantSku
        +Number quantity
        +Number reservedQuantity
        +Number minStock
        +String location
        +Date lastUpdated
        +InventoryMovement[] movements
        +updateStock()
        +reserveStock()
        +releaseStock()
        +checkLowStock()
    }

    class InventoryMovement {
        +String type
        +Number quantity
        +String reason
        +String reference
        +Date createdAt
        +String createdBy
    }

    class Wishlist {
        +ObjectId _id
        +ObjectId userId
        +WishlistItem[] items
        +Date createdAt
        +Date updatedAt
        +addItem()
        +removeItem()
        +clear()
    }

    class WishlistItem {
        +ObjectId productId
        +String variantSku
        +Date addedAt
    }

    %% Relations principales
    User ||--o{ Order : "passe"
    User ||--|| Cart : "possède"
    User ||--o{ Review : "écrit"
    User ||--o{ Address : "a"
    User ||--|| Wishlist : "possède"
    
    Product ||--o{ ProductVariant : "a des variants"
    Product ||--o{ OrderItem : "inclus dans"
    Product ||--o{ CartItem : "ajouté à"
    Product ||--o{ Review : "reçoit"
    Product }o--|| Category : "appartient à"
    Product ||--o{ Upload : "a des images"
    Product ||--|| Inventory : "stock géré par"
    
    Category ||--o{ Category : "parent/enfant"
    
    Order ||--o{ OrderItem : "contient"
    Order }o--|| Address : "livré à"
    Order }o--|| Address : "facturé à"
    Order }o--|| OrderDates : "a des dates"
    
    Cart ||--o{ CartItem : "contient"
    
    Inventory ||--o{ InventoryMovement : "historique"
    
    Wishlist ||--o{ WishlistItem : "contient"
    
    Review }o--|| ProductVariant : "évalue"
    
    %% Relations secondaires
    Coupon ||--o{ Order : "appliqué à"
    Upload ||--o{ Review : "images de review"
    Upload ||--o{ Product : "images produit"
```

## 📊 Diagramme ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string email UK
        string password
        string firstName
        string lastName
        string phone
        string role
        boolean isActive
        boolean emailVerified
        date createdAt
        date updatedAt
    }

    PRODUCT {
        ObjectId _id PK
        string name
        string description
        number basePrice
        string category
        string brand
        string sku UK
        boolean featured
        string[] tags
        number rating
        number reviewsCount
        boolean isActive
        date createdAt
        date updatedAt
    }

    PRODUCT_VARIANT {
        ObjectId _id PK
        ObjectId productId FK
        string sku UK
        string size
        string color
        number price
        number originalPrice
        number quantity
        string[] images
        boolean inStock
    }

    CATEGORY {
        ObjectId _id PK
        string name
        string slug UK
        string description
        string image
        ObjectId parentId FK
        number level
        string path
        number productCount
        boolean featured
        number order
        boolean isActive
    }

    CART {
        ObjectId _id PK
        ObjectId userId FK
        string sessionId
        number totalAmount
        date createdAt
        date updatedAt
    }

    CART_ITEM {
        ObjectId _id PK
        ObjectId cartId FK
        ObjectId productId FK
        string variantSku
        number quantity
        number price
        string size
        string color
    }

    ORDER {
        ObjectId _id PK
        string orderNumber UK
        ObjectId userId FK
        string customerEmail
        string customerPhone
        number subtotal
        number shippingCost
        number totalAmount
        string status
        string paymentStatus
        string trackingNumber
        date createdAt
    }

    ORDER_ITEM {
        ObjectId _id PK
        ObjectId orderId FK
        ObjectId productId FK
        string variantSku
        string productName
        number quantity
        number price
        number subtotal
    }

    ADDRESS {
        ObjectId _id PK
        ObjectId userId FK
        string firstName
        string lastName
        string street
        string city
        string postalCode
        string country
        string type
        boolean isDefault
    }

    REVIEW {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId productId FK
        string variantSku
        number rating
        string title
        string comment
        boolean verified
        number helpfulCount
        date createdAt
    }

    INVENTORY {
        ObjectId _id PK
        ObjectId productId FK
        string variantSku
        number quantity
        number reservedQuantity
        number minStock
        date lastUpdated
    }

    WISHLIST {
        ObjectId _id PK
        ObjectId userId FK
        date createdAt
    }

    WISHLIST_ITEM {
        ObjectId _id PK
        ObjectId wishlistId FK
        ObjectId productId FK
        string variantSku
        date addedAt
    }

    %% Relations
    USER ||--o{ ORDER : "places"
    USER ||--|| CART : "has"
    USER ||--o{ ADDRESS : "has"
    USER ||--o{ REVIEW : "writes"
    USER ||--|| WISHLIST : "has"

    PRODUCT ||--o{ PRODUCT_VARIANT : "has"
    PRODUCT ||--o{ CART_ITEM : "added_to"
    PRODUCT ||--o{ ORDER_ITEM : "included_in"
    PRODUCT ||--o{ REVIEW : "receives"
    PRODUCT }o--|| CATEGORY : "belongs_to"
    PRODUCT ||--|| INVENTORY : "tracked_by"

    CATEGORY ||--o{ CATEGORY : "parent_child"

    CART ||--o{ CART_ITEM : "contains"

    ORDER ||--o{ ORDER_ITEM : "contains"
    ORDER }o--|| ADDRESS : "shipped_to"
    ORDER }o--|| ADDRESS : "billed_to"

    WISHLIST ||--o{ WISHLIST_ITEM : "contains"
```

## 🔍 Vue d'Architecture Système

```mermaid
graph TB
    subgraph "Frontend - Next.js"
        A[Pages Publiques] --> B[Composants UI]
        C[Pages Admin] --> B
        B --> D[API Calls]
    end

    subgraph "Backend - API Routes"
        D --> E[Route Handlers]
        E --> F[Validation Middleware]
        F --> G[Business Logic]
    end

    subgraph "Base de Données - MongoDB"
        G --> H[(Collections)]
        H --> I[Products]
        H --> J[Users]
        H --> K[Orders]
        H --> L[Categories]
        H --> M[Reviews]
        H --> N[Inventory]
    end

    subgraph "Services Externes"
        O[Upload Images]
        P[Email Service]
        Q[Payment Gateway]
        R[Shipping API]
    end

    G --> O
    G --> P
    G --> Q
    G --> R

    style A fill:#e1f5fe
    style C fill:#f3e5f5
    style H fill:#e8f5e8
    style O fill:#fff3e0
```

## 🔍 Analyse de la Structure Complète

### ✅ Fonctionnalités Couvertes

#### 🛍️ **E-commerce Core**
- ✅ Gestion des produits avec variants (taille, couleur)
- ✅ Système de catégories hiérarchiques
- ✅ Panier d'achat avec session
- ✅ Système de commandes complet
- ✅ Gestion des stocks et inventaire

#### 👥 **Gestion Utilisateurs**
- ✅ Authentification et profils utilisateurs
- ✅ Adresses multiples par utilisateur
- ✅ Rôles et permissions
- ✅ Liste de souhaits (wishlist)

#### 📦 **Logistique et Commandes**
- ✅ Calculs complexes (taxes, livraison, remises)
- ✅ Statuts de commande avec dates
- ✅ Numéros de suivi
- ✅ Adresses de livraison et facturation séparées

#### ⭐ **Engagement Client**
- ✅ Système de reviews et notes
- ✅ Coupons et codes promo
- ✅ Newsletter avec préférences
- ✅ Images dans les reviews

#### 📊 **Administration et Analytics**
- ✅ Upload et gestion d'images
- ✅ Historique des mouvements de stock
- ✅ Métadonnées SEO
- ✅ Modération des reviews

### 🚀 **Points Forts de la Structure**

#### 1. **Flexibilité des Variants**
```javascript
// Permet des configurations complexes
ProductVariant {
  sku: "TSHIRT-M-ROUGE-001",
  size: "M",
  color: "Rouge",
  price: 29.99,      // Prix spécifique au variant
  quantity: 15,      // Stock par variant
  images: ["rouge-m-front.jpg", "rouge-m-back.jpg"]
}
```

#### 2. **Gestion Avancée des Commandes**
```javascript
Order {
  orderNumber: "CMD-2025-001",
  status: "confirmed",      // pending → confirmed → shipped → delivered
  paymentStatus: "paid",    // pending → paid → refunded
  dates: {
    ordered: "2025-01-15",
    confirmed: "2025-01-15",
    shipped: "2025-01-16",
    delivered: null
  }
}
```

#### 3. **Système d'Inventaire Robuste**
```javascript
Inventory {
  quantity: 100,           // Stock disponible
  reservedQuantity: 5,     // Stock réservé (commandes en attente)
  minStock: 10,            // Seuil d'alerte
  movements: [             // Historique complet
    {
      type: "purchase",
      quantity: +50,
      reason: "Réapprovisionnement",
      date: "2025-01-10"
    }
  ]
}
```

### ⚡ **Optimisations Incluses**

#### 1. **Performance**
- Index sur `email`, `sku`, `orderNumber`, `slug`
- Dénormalisation calculée (rating, reviewsCount, productCount)
- Pagination native avec les ObjectId MongoDB

#### 2. **Scalabilité**
- Séparation des préoccupations (Product/ProductVariant)
- Sessions pour utilisateurs invités
- Upload d'images découplé

#### 3. **Sécurité**
- Validation des données à tous les niveaux
- Hachage des mots de passe
- Modération des contenus utilisateurs

### 🔧 **Cas d'Usage Supportés**

#### **Pour un E-commerce Complet**
1. **Navigation produits** → Categories hiérarchiques
2. **Recherche avancée** → Tags, filtres par attributs
3. **Panier invité** → SessionId pour non-connectés
4. **Checkout express** → Adresses sauvegardées
5. **Suivi commande** → Numéros de tracking
6. **Fidélisation** → Wishlist, coupons, newsletter
7. **SEO optimisé** → Slugs, métadonnées
8. **Analytics** → Historiques, mouvements

#### **Pour l'Administration**
1. **Gestion stock** → Alertes, réapprovisionnement
2. **Modération** → Reviews, contenus
3. **Marketing** → Coupons, promotions
4. **Logistique** → Suivi expéditions
5. **Reporting** → Ventes, stocks, clients

### 📈 **Évolutions Futures Possibles**

#### **Phase 2: Fonctionnalités Avancées**
- **Recommandations** → Produits similaires, "vu récemment"
- **Multi-vendeurs** → Marketplace
- **Abonnements** → Livraisons récurrentes
- **Programme fidélité** → Points, niveaux
- **Chat client** → Support en temps réel

#### **Phase 3: Intelligence**
- **IA Recommandations** → Machine Learning
- **Prédiction stock** → Algorithmes prédictifs
- **Analyse comportementale** → Heat maps, parcours
- **Personnalisation** → Contenu adaptatif

### 🛠️ **Considérations d'Implémentation**

#### **MongoDB Indexes Recommandés**
```javascript
// Collections critiques
db.products.createIndex({ "category": 1, "featured": 1 })
db.products.createIndex({ "variants.sku": 1 }, { unique: true })
db.orders.createIndex({ "userId": 1, "createdAt": -1 })
db.reviews.createIndex({ "productId": 1, "rating": 1 })
```

#### **Validation Schema**
```javascript
// Exemple pour Product
{
  $jsonSchema: {
    bsonType: "object",
    required: ["name", "basePrice", "category"],
    properties: {
      name: { bsonType: "string", minLength: 1, maxLength: 200 },
      basePrice: { bsonType: "number", minimum: 0 },
      variants: {
        bsonType: "array",
        items: {
          bsonType: "object",
          required: ["sku", "size", "color", "price", "quantity"]
        }
      }
    }
  }
}
```

## 📋 Plan d'Implémentation Recommandé

### 🚀 **Phase 1: Foundation (Semaines 1-2)**
1. ✅ **Migration des données existantes**
   - Conversion Product → Product + ProductVariant
   - Restructuration des catégories avec `parentId`
   - Validation des données

2. 🔄 **API Core mise à jour**
   - Routes produits avec variants
   - Gestion stock par variant
   - Upload images optimisé

3. � **Frontend adapté**
   - Sélecteur taille/couleur
   - Affichage stock en temps réel
   - Panier avec variants

### 🛒 **Phase 2: E-commerce Complet (Semaines 3-4)**
1. **Système utilisateurs**
   - Authentification JWT
   - Profils et adresses
   - Rôles admin/client

2. **Panier et commandes**
   - Panier persistant
   - Checkout process
   - Gestion statuts commande

3. **Paiement et logistique**
   - Intégration paiement
   - Calcul frais de port
   - Email confirmations

### ⭐ **Phase 3: Engagement (Semaines 5-6)**
1. **Reviews et ratings**
   - Système d'évaluation
   - Modération automatique
   - Images dans reviews

2. **Marketing tools**
   - Codes promo
   - Newsletter
   - Wishlist

3. **SEO et performance**
   - URLs optimisées
   - Métadonnées
   - Cache intelligent

### 📊 **Phase 4: Analytics & Admin (Semaines 7-8)**
1. **Dashboard admin**
   - Gestion stocks
   - Reporting ventes
   - Modération contenus

2. **Optimisations**
   - Index base de données
   - Cache Redis
   - CDN pour images

3. **Monitoring**
   - Logs système
   - Alertes stock
   - Performance tracking

## 🤔 Questions de Configuration

### **📦 Gestion des Variants**
**Question**: Voulez-vous des prix différents selon la taille/couleur ?
- **Option A**: Prix unique par produit
- **Option B**: Prix variable par variant ✅ *Recommandé*

**Exemple**:
```javascript
// Option B - Plus flexible
{
  name: "T-shirt Premium",
  variants: [
    { size: "S", color: "Blanc", price: 25.99 },
    { size: "XL", color: "Blanc", price: 27.99 }, // +2€ pour XL
    { size: "S", color: "Or", price: 29.99 }      // +4€ pour couleur premium
  ]
}
```

### **📊 Gestion Stock**
**Question**: Stock global ou par variant ?
- **Recommandation**: Stock par variant ✅

```javascript
// Exemple stock par variant
{
  variants: [
    { sku: "TSHIRT-S-BLANC", quantity: 10 },
    { sku: "TSHIRT-M-BLANC", quantity: 0 },  // Rupture M blanc
    { sku: "TSHIRT-S-ROUGE", quantity: 5 }
  ]
}
```

### **👥 Utilisateurs Invités**
**Question**: Permettre commandes sans compte ?
- **Recommandation**: Oui, avec email obligatoire ✅

```javascript
Order {
  userId: null,              // Invité
  customerEmail: "client@email.com",
  sessionId: "sess_abc123"   // Pour tracking
}
```

### **🏷️ Catégories**
**Question**: Combien de niveaux de hiérarchie ?
- **Recommandation**: 3 niveaux maximum ✅

```
Niveau 1: Vêtements
├── Niveau 2: Femme
│   ├── Niveau 3: T-shirts
│   └── Niveau 3: Robes
└── Niveau 2: Homme
    ├── Niveau 3: Chemises
    └── Niveau 3: Pantalons
```

### **📸 Images**
**Question**: Combien d'images par produit ?
- **Recommandation**: 
  - 5 images produit principales
  - 3 images par variant (couleur)
  - Format WebP + JPEG fallback

## 🎯 Priorités par Audience

### **👑 Pour le Business Owner**
1. **ROI immédiat**: Commandes fonctionnelles
2. **Gestion simple**: Interface admin intuitive  
3. **Analytics**: Ventes, stocks, clients

### **🛍️ Pour les Clients**
1. **UX fluide**: Navigation, recherche, panier
2. **Confiance**: Reviews, sécurité, SAV
3. **Mobile-first**: Responsive design

### **⚙️ Pour les Développeurs**
1. **Code maintenable**: Structure claire
2. **Performance**: Optimisations DB/Frontend
3. **Évolutivité**: Architecture scalable

## 🚀 Next Steps

### **Immédiat** (Cette semaine)
1. Valider cette structure avec l'équipe
2. Planifier la migration des données
3. Estimer les efforts de développement

### **Court terme** (Mois 1)
1. Implémenter Phase 1 + 2
2. Tests utilisateurs sur MVP
3. Ajustements basés sur feedback

### **Moyen terme** (Mois 2-3)
1. Phases 3 + 4 
2. Optimisations performance
3. Fonctionnalités avancées

Cette structure vous donne une base solide pour un e-commerce moderne et évolutif. Qu'en pensez-vous ? Y a-t-il des aspects à modifier ou approfondir ?
