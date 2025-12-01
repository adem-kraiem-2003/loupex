import { NextResponse } from "next/server";
import { logger } from './logger';

// Réponse de succès standardisée
export const successResponse = (data, message = "Opération réussie", status = 200) => {
  return NextResponse.json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  }, { status });
};

// Réponse d'erreur standardisée
export const errorResponse = (message = "Une erreur est survenue", status = 500, errors = null) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString()
  };

  if (errors) {
    response.errors = errors;
  }

  return NextResponse.json(response, { status });
};

// Réponse de validation échouée
export const validationErrorResponse = (errors) => {
  return NextResponse.json({
    success: false,
    message: "Erreurs de validation",
    errors,
    timestamp: new Date().toISOString()
  }, { status: 400 });
};

// Réponse pour ressource non trouvée
export const notFoundResponse = (resource = "Ressource") => {
  return NextResponse.json({
    success: false,
    message: `${resource} non trouvé(e)`,
    timestamp: new Date().toISOString()
  }, { status: 404 });
};

// Réponse pour erreur d'authentification
export const unauthorizedResponse = (message = "Accès non autorisé") => {
  return NextResponse.json({
    success: false,
    message,
    timestamp: new Date().toISOString()
  }, { status: 401 });
};

// Réponse pour erreur de permissions
export const forbiddenResponse = (message = "Permissions insuffisantes") => {
  return NextResponse.json({
    success: false,
    message,
    timestamp: new Date().toISOString()
  }, { status: 403 });
};

// Réponse paginée
export const paginatedResponse = (data, pagination, message = "Données récupérées avec succès") => {
  return NextResponse.json({
    success: true,
    message,
    data,
    pagination,
    timestamp: new Date().toISOString()
  }, { status: 200 });
};

// Handler d'erreur global
export const handleApiError = (error, operation = "opération") => {
  logger.error(`${operation} failed`, error, '[API]');
  
  // Erreurs MongoDB spécifiques
  if (error.code === 11000) {
    return errorResponse("Cette ressource existe déjà", 409);
  }
  
  if (error.name === 'ValidationError') {
    return validationErrorResponse([error.message]);
  }
  
  if (error.name === 'CastError') {
    return errorResponse("ID invalide", 400);
  }
  
  // Erreur générique
  return errorResponse(`Erreur lors de ${operation}`, 500);
};
