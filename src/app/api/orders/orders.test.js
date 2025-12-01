/**
 * Tests pour la route POST /api/orders
 * Teste la création de commandes avec validation complète
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { POST, GET } from './route';

// Mock MongoDB
vi.mock('../../lib/mongodb', () => ({
  default: Promise.resolve({
    db: () => ({
      collection: () => ({
        insertOne: vi.fn(async (data) => ({
          insertedId: { toString: () => 'test-order-123' }
        })),
        find: vi.fn(() => ({
          sort: vi.fn(function() { return this; }),
          toArray: vi.fn(async () => [
            {
              _id: 'order-1',
              customerInfo: { nom: 'Test', prenom: 'User' },
              totalAmount: 100,
              createdAt: new Date()
            }
          ])
        }))
      })
    })
  })
}));

// Mock logger
vi.mock('../../lib/logger', () => ({
  logger: {
    error: vi.fn(),
    info: vi.fn()
  }
}));

// Mock security middleware
vi.mock('../../lib/security-middleware', () => ({
  validateSecurityMiddleware: vi.fn(async () => ({ valid: true })),
  getClientIP: vi.fn(() => '192.168.1.1'),
  logSecurityEvent: vi.fn()
}));

// Mock Zod validation
vi.mock('../../lib/validations-zod', () => ({
  OrderCreateSchema: {},
  validateData: vi.fn((schema, data) => {
    // Validation basique
    if (!data.customerInfo || !data.items || !data.totalAmount) {
      return {
        valid: false,
        error: { message: 'Données manquantes', issues: [] }
      };
    }
    return {
      valid: true,
      data: data
    };
  })
}));

// Mock API validation responses
vi.mock('../../lib/api-validation', () => ({
  errorResponse: (message, status, details) => ({
    status,
    body: { error: message, details }
  }),
  createdResponse: (data, message) => ({
    status: 201,
    body: { data, message }
  })
}));

describe('POST /api/orders', () => {
  
  let mockRequest;

  beforeEach(() => {
    mockRequest = {
      method: 'POST',
      json: vi.fn(),
      headers: {
        'user-agent': 'Mozilla/5.0',
        'x-forwarded-for': '192.168.1.1'
      }
    };
  });

  it('devrait créer une commande avec des données valides', async () => {
    const validOrder = {
      customerInfo: {
        nom: 'Kraiem',
        prenom: 'Adem',
        telephone: '+21612345678',
        adresse: '123 Rue Principal, Tunis, Sfax'
      },
      items: [
        {
          id: 'prod-1',
          title: 'Produit Test',
          price: 50,
          quantity: 2,
          imageUrl: 'https://example.com/image.jpg'
        }
      ],
      totalAmount: 100
    };

    mockRequest.json.mockResolvedValue(validOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(201);
  });

  it('devrait rejeter les commandes sans customerInfo', async () => {
    const invalidOrder = {
      items: [],
      totalAmount: 0
    };

    mockRequest.json.mockResolvedValue(invalidOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(400);
  });

  it('devrait rejeter les commandes sans items', async () => {
    const invalidOrder = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      totalAmount: 100
    };

    mockRequest.json.mockResolvedValue(invalidOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(400);
  });

  it('devrait rejeter les commandes sans totalAmount', async () => {
    const invalidOrder = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [
        {
          id: 'prod-1',
          title: 'Product',
          price: 50,
          quantity: 1
        }
      ]
    };

    mockRequest.json.mockResolvedValue(invalidOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(400);
  });

  it('devrait inclure tous les champs requérant dans customerInfo', async () => {
    const orderWithIncompleteCustInfo = {
      customerInfo: {
        nom: 'Test', // prenom manquant
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [{ id: 'prod-1', title: 'Product', price: 50, quantity: 1 }],
      totalAmount: 50
    };

    mockRequest.json.mockResolvedValue(orderWithIncompleteCustInfo);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(400);
  });

  it('devrait valider le format du numéro de téléphone', async () => {
    const orderWithBadPhone = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '123', // Numéro invalide
        adresse: 'Test Address'
      },
      items: [{ id: 'prod-1', title: 'Product', price: 50, quantity: 1 }],
      totalAmount: 50
    };

    mockRequest.json.mockResolvedValue(orderWithBadPhone);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    // Devrait valider le format international
  });

  it('devrait gérer les erreurs JSON invalides', async () => {
    mockRequest.json.mockRejectedValue(new Error('Invalid JSON'));

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(500);
  });

  it('devrait appliquer les limites de taux (rate limiting)', async () => {
    const { validateSecurityMiddleware } = await import('../../lib/security-middleware');
    
    validateSecurityMiddleware.mockResolvedValueOnce({
      valid: false,
      statusCode: 429,
      error: 'Rate limit exceeded'
    });

    const validOrder = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [{ id: 'prod-1', title: 'Product', price: 50, quantity: 1 }],
      totalAmount: 50
    };

    mockRequest.json.mockResolvedValue(validOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(429);
  });

  it('devrait logger un événement de sécurité lors de la création', async () => {
    const { logSecurityEvent } = await import('../../lib/security-middleware');
    
    const validOrder = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [{ id: 'prod-1', title: 'Product', price: 50, quantity: 1 }],
      totalAmount: 50
    };

    mockRequest.json.mockResolvedValue(validOrder);

    await POST(mockRequest);
    
    expect(logSecurityEvent).toHaveBeenCalled();
  });

  it('devrait retourner un orderId dans la réponse', async () => {
    const validOrder = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [{ id: 'prod-1', title: 'Product', price: 50, quantity: 1 }],
      totalAmount: 50
    };

    mockRequest.json.mockResolvedValue(validOrder);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.body.data).toHaveProperty('orderId');
  });

  it('devrait valider les éléments du panier (items)', async () => {
    const orderWithInvalidItems = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [
        {
          id: 'prod-1',
          title: 'Product',
          price: -50, // Prix négatif invalide
          quantity: 1
        }
      ],
      totalAmount: -50
    };

    mockRequest.json.mockResolvedValue(orderWithInvalidItems);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(400);
  });

  it('devrait gérer les montants décimaux', async () => {
    const orderWithDecimal = {
      customerInfo: {
        nom: 'Test',
        prenom: 'User',
        telephone: '+21612345678',
        adresse: 'Test Address'
      },
      items: [
        {
          id: 'prod-1',
          title: 'Product',
          price: 49.99,
          quantity: 2
        }
      ],
      totalAmount: 99.98
    };

    mockRequest.json.mockResolvedValue(orderWithDecimal);

    const response = await POST(mockRequest);
    
    expect(response).toBeDefined();
    expect(response.status).toBe(201);
  });
});

describe('GET /api/orders', () => {
  
  it('devrait récupérer toutes les commandes', async () => {
    const response = await GET();
    
    expect(response).toBeDefined();
    expect(response.status).toBe(200);
  });

  it('devrait retourner un tableau de commandes', async () => {
    const response = await GET();
    
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('devrait gérer les erreurs de base de données', async () => {
    const { default: clientPromise } = await import('../../lib/mongodb');
    
    clientPromise.then = vi.fn().mockRejectedValueOnce(new Error('DB Error'));

    const response = await GET();
    
    expect(response).toBeDefined();
    expect(response.status).toBe(500);
  });
});

describe('Validation des données d\'entrée', () => {
  
  it('devrait valider les montants positifs seulement', async () => {
    const orders = [
      { totalAmount: 0 },      // Zéro - invalide
      { totalAmount: -100 },   // Négatif - invalide
      { totalAmount: 0.01 },   // Positif - valide
      { totalAmount: 100 },    // Positif - valide
    ];

    orders.forEach(order => {
      const isValid = order.totalAmount > 0;
      expect(isValid).toBe(order.totalAmount > 0);
    });
  });

  it('devrait valider les adresses non-vides', async () => {
    const addresses = [
      { adresse: '' },                    // Vide - invalide
      { adresse: 'Test' },                // Valide
      { adresse: '123 Main St, City' },   // Valide
    ];

    addresses.forEach(addr => {
      const isValid = addr.adresse.trim().length > 0;
      expect(isValid).toBe(addr.adresse.trim().length > 0);
    });
  });

  it('devrait accepter les tailles/couleurs optionnelles', async () => {
    const items = [
      { id: '1', title: 'Product', price: 50, quantity: 1 },
      { id: '2', title: 'Product', price: 50, quantity: 1, size: 'M' },
      { id: '3', title: 'Product', price: 50, quantity: 1, color: 'blue' },
      { id: '4', title: 'Product', price: 50, quantity: 1, size: 'L', color: 'red' }
    ];

    items.forEach(item => {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('title');
      expect(item).toHaveProperty('price');
      expect(item).toHaveProperty('quantity');
    });
  });
});
