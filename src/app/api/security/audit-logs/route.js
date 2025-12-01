/**
 * Endpoint pour consulter les logs d'audit
 * ⚠️ À protéger avec authentification admin
 */
import { NextResponse } from 'next/server';
import { logger } from '../../../lib/logger';
import {
  getAuditLogs,
  cleanOldLogs,
  getClientIP,
  logSecurityEvent,
} from '../../../lib/security-middleware.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const ip = getClientIP(request);

    // 🔒 À IMPLÉMENTER: Vérifier que c'est un admin
    // const session = await getServerSession(authOptions);
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    // }

    // Paramètres de filtrage
    const type = searchParams.get('type'); // 'xss_attempt', 'csrf_failure', 'rate_limit', etc.
    const severity = searchParams.get('severity'); // 'critical', 'warning', 'info'
    const hours = parseInt(searchParams.get('hours')) || 24;
    const ipFilter = searchParams.get('ip');

    // Récupérer les logs filtrés
    const logs = getAuditLogs({
      type,
      ip: ipFilter,
      severity,
      hours,
    });

    logSecurityEvent({
      type: 'audit_logs_accessed',
      ip,
      endpoint: '/api/security/audit-logs',
      method: 'GET',
      severity: 'info',
      details: { logsReturned: logs.length, filters: { type, severity, hours } },
    });

    return NextResponse.json({
      success: true,
      data: logs,
      total: logs.length,
      filters: { type, severity, hours },
    });

  } catch (error) {
    logger.error('Fetch audit logs failed', error, '[Security]');
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des logs' },
      { status: 500 }
    );
  }
}

/**
 * POST - Nettoyer les anciens logs
 * ⚠️ À protéger avec authentification admin
 */
export async function POST(request) {
  try {
    const ip = getClientIP(request);
    const body = await request.json();
    const hoursOld = parseInt(body.hoursOld) || 24;

    // 🔒 À IMPLÉMENTER: Vérifier que c'est un admin
    // const session = await getServerSession(authOptions);
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    // }

    const result = cleanOldLogs(hoursOld);

    logSecurityEvent({
      type: 'audit_logs_cleaned',
      ip,
      endpoint: '/api/security/audit-logs',
      method: 'POST',
      severity: 'info',
      details: { removed: result.removed, remaining: result.remaining },
    });

    return NextResponse.json({
      success: true,
      message: `${result.removed} logs supprimés`,
      data: result,
    });

  } catch (error) {
    logger.error('Clean audit logs failed', error, '[Security]');
    return NextResponse.json(
      { error: 'Erreur lors du nettoyage des logs' },
      { status: 500 }
    );
  }
}
