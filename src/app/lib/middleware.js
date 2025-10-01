import { NextResponse } from "next/server";

// Middleware pour gérer les CORS
export const corsMiddleware = (request) => {
  const response = NextResponse.next();
  
  // Configurer les headers CORS
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  return response;
};

// Middleware pour logger les requêtes
export const loggerMiddleware = (request) => {
  const start = Date.now();
  const { method, url } = request;
  const timestamp = new Date().toISOString();
  
  console.log(`[${timestamp}] ${method} ${url} - Started`);
  
  // Retourner une fonction pour logger la fin de la requête
  return (response) => {
    const duration = Date.now() - start;
    const status = response?.status || 'Unknown';
    console.log(`[${timestamp}] ${method} ${url} - ${status} (${duration}ms)`);
  };
};

// Middleware pour valider le content-type
export const validateContentType = (request, requiredType = 'application/json') => {
  const contentType = request.headers.get('content-type');
  
  if (request.method === 'POST' || request.method === 'PUT') {
    if (!contentType || !contentType.includes(requiredType)) {
      return NextResponse.json({
        success: false,
        message: `Content-Type doit être ${requiredType}`,
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }
  }
  
  return null;
};

// Middleware pour limiter la taille des requêtes
export const validateRequestSize = (request, maxSizeInMB = 10) => {
  const contentLength = request.headers.get('content-length');
  
  if (contentLength) {
    const sizeInMB = parseInt(contentLength) / (1024 * 1024);
    
    if (sizeInMB > maxSizeInMB) {
      return NextResponse.json({
        success: false,
        message: `La taille de la requête ne peut pas dépasser ${maxSizeInMB}MB`,
        timestamp: new Date().toISOString()
      }, { status: 413 });
    }
  }
  
  return null;
};

// Wrapper pour les handlers d'API avec gestion d'erreur automatique
export const withErrorHandling = (handler) => {
  return async (request, context) => {
    const logEnd = loggerMiddleware(request);
    
    try {
      // Valider le content-type
      const contentTypeError = validateContentType(request);
      if (contentTypeError) {
        logEnd(contentTypeError);
        return contentTypeError;
      }
      
      // Valider la taille de la requête
      const sizeError = validateRequestSize(request);
      if (sizeError) {
        logEnd(sizeError);
        return sizeError;
      }
      
      // Exécuter le handler
      const response = await handler(request, context);
      logEnd(response);
      return response;
      
    } catch (error) {
      console.error('Erreur non gérée dans l\'API:', error);
      
      const errorResponse = NextResponse.json({
        success: false,
        message: 'Erreur interne du serveur',
        timestamp: new Date().toISOString()
      }, { status: 500 });
      
      logEnd(errorResponse);
      return errorResponse;
    }
  };
};

// Middleware pour gérer les méthodes HTTP autorisées
export const allowedMethods = (methods = []) => {
  return (request) => {
    if (!methods.includes(request.method)) {
      return NextResponse.json({
        success: false,
        message: `Méthode ${request.method} non autorisée`,
        allowedMethods: methods,
        timestamp: new Date().toISOString()
      }, { status: 405 });
    }
    return null;
  };
};
