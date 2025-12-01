/**
 * Professional Logger for Loupex
 * Manages debug logs with environment-aware behavior
 * - Development: All logs are output
 * - Production: Only errors and warnings are output
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  timestamp: string;
  message: string;
  data?: unknown;
  context?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(context: string, message: string): string {
    return `[${context}] ${message}`;
  }

  private shouldLog(level: LogLevel): boolean {
    // In production, only log errors and warnings
    if (!this.isDevelopment) {
      return level === 'error' || level === 'warn';
    }
    return true;
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: unknown,
    context?: string
  ): LogEntry {
    return {
      level,
      timestamp: this.formatTimestamp(),
      message,
      data,
      context,
    };
  }

  private outputLog(entry: LogEntry): void {
    const prefix = `${entry.timestamp} [${entry.level.toUpperCase()}]${entry.context ? ` ${entry.context}` : ''}`;
    const output = `${prefix}: ${entry.message}`;

    switch (entry.level) {
      case 'error':
        console.error(output, entry.data !== undefined ? entry.data : '');
        break;
      case 'warn':
        console.warn(output, entry.data !== undefined ? entry.data : '');
        break;
      case 'info':
        console.info(output, entry.data !== undefined ? entry.data : '');
        break;
      case 'debug':
        console.log(output, entry.data !== undefined ? entry.data : '');
        break;
    }
  }

  /**
   * Debug level - Development only
   */
  debug(message: string, data?: unknown, context?: string): void {
    if (!this.shouldLog('debug')) return;
    const entry = this.createLogEntry('debug', message, data, context);
    this.outputLog(entry);
  }

  /**
   * Info level - Development only
   */
  info(message: string, data?: unknown, context?: string): void {
    if (!this.shouldLog('info')) return;
    const entry = this.createLogEntry('info', message, data, context);
    this.outputLog(entry);
  }

  /**
   * Warning level - Always logged
   */
  warn(message: string, data?: unknown, context?: string): void {
    if (!this.shouldLog('warn')) return;
    const entry = this.createLogEntry('warn', message, data, context);
    this.outputLog(entry);
  }

  /**
   * Error level - Always logged
   */
  error(message: string, error?: Error | unknown, context?: string): void {
    if (!this.shouldLog('error')) return;
    const entry = this.createLogEntry('error', message, error, context);
    this.outputLog(entry);
  }

  /**
   * Middleware helper - Log access attempts
   */
  middleware(status: 'allowed' | 'denied' | 'expired', details?: Record<string, unknown>): void {
    const messages = {
      allowed: '✅ Accès autorisé',
      denied: '❌ Accès refusé',
      expired: '❌ Token expiré',
    };
    this.debug(messages[status], details, '[Middleware]');
  }

  /**
   * API helper - Log API calls
   */
  api(method: string, route: string, status?: number, data?: unknown): void {
    const message = `${method} ${route}${status ? ` (${status})` : ''}`;
    this.debug(message, data, '[API]');
  }

  /**
   * Authentication helper - Log auth events
   */
  auth(event: string, data?: unknown): void {
    this.debug(event, data, '[Auth]');
  }

  /**
   * Database helper - Log database operations
   */
  database(operation: string, data?: unknown): void {
    this.debug(operation, data, '[Database]');
  }
}

// Export singleton instance
export const logger = new Logger();

// Export for testing
export { Logger };
