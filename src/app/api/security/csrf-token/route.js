/**
 * Endpoint pour générer un token CSRF
 * À appeler depuis le client AVANT soumission de formulaire
 */
import { NextResponse } from 'next/server';
import { logger } from '../../../lib/logger';
import { generateCSRFToken, logSecurityEvent, getClientIP } from '../../../lib/security-middleware.js';

export async function GET(request) {
  try {
    const ip = getClientIP(request);
    
    // Générer un nouveau token CSRF
    const csrfToken = generateCSRFToken();

    logSecurityEvent({
      type: 'csrf_token_generated',
      ip,
      endpoint: '/api/security/csrf-token',
      method: 'GET',
      severity: 'info',
      details: { tokenGenerated: true },
    });

    return NextResponse.json({
      success: true,
      csrfToken,
      expiresIn: 3600, // 1 heure
    });

  } catch (error) {
    logger.error('CSRF token generation failed', error, '[Security]');
    return NextResponse.json(
      { error: 'Erreur lors de la génération du token' },
      { status: 500 }
    );
  }
}
