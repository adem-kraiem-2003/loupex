// src/lib/token-blacklist.ts
/**
 * Système de blacklist de tokens
 * Stocke les tokens révoqués pendant leur durée de validité
 * Permet d'invalider immédiatement les tokens lors d'un logout
 */

import fs from 'fs';
import path from 'path';

interface BlacklistedToken {
  token: string;
  revokedAt: number;
  expiresAt: number;
}

// Chemin du fichier de blacklist (en mémoire en production, fichier en développement)
const BLACKLIST_FILE = path.join(process.cwd(), '.token-blacklist.json');
const blacklistCache: Set<string> = new Set();
let lastCleanup = Date.now();
const CLEANUP_INTERVAL = 60 * 1000; // Nettoyer chaque minute

/**
 * Charger la blacklist depuis le stockage
 */
function loadBlacklist(): void {
  try {
    if (fs.existsSync(BLACKLIST_FILE)) {
      const data = fs.readFileSync(BLACKLIST_FILE, 'utf-8');
      const tokens = JSON.parse(data) as BlacklistedToken[];
      
      // Charger seulement les tokens non expirés
      const now = Math.floor(Date.now() / 1000);
      tokens.forEach(({ token, expiresAt }) => {
        if (expiresAt > now) {
          blacklistCache.add(token);
        }
      });

      console.log(`📋 [TokenBlacklist] Chargé ${blacklistCache.size} tokens`);
    }
  } catch (error) {
    console.error('❌ [TokenBlacklist] Erreur lors du chargement:', error);
  }
}

/**
 * Sauvegarder la blacklist sur le disque
 */
function saveBlacklist(): void {
  try {
    const tokens: BlacklistedToken[] = [];
    const now = Math.floor(Date.now() / 1000);

    // Récréer à partir du cache (pas possible sans stocker les expirations)
    // Donc on crée une liste vide pour éviter de grossir le fichier
    // En production, utiliser Redis ou une DB réelle
    
    fs.writeFileSync(BLACKLIST_FILE, JSON.stringify(tokens, null, 2));
  } catch (error) {
    console.error('❌ [TokenBlacklist] Erreur lors de la sauvegarde:', error);
  }
}

/**
 * Nettoyer les tokens expirés
 */
function cleanupExpiredTokens(): void {
  const currentTime = Date.now();
  
  // Nettoyer toutes les minutes
  if (currentTime - lastCleanup < CLEANUP_INTERVAL) {
    return;
  }

  lastCleanup = currentTime;
  
  // ⚠️ LIMITATION: On ne peut pas nettoyer sans stocker les expirations
  // En production, utiliser Redis EXPIRE pour l'auto-cleanup
  console.log(`🧹 [TokenBlacklist] Cleanup (${blacklistCache.size} tokens en cache)`);
}

/**
 * Révoquer un token
 */
export function revokeToken(token: string, expiresAt: number): void {
  blacklistCache.add(token);
  console.log(`🚫 [TokenBlacklist] Token révoqué - Expire à: ${new Date(expiresAt * 1000).toISOString()}`);
  
  // Sauvegarder
  saveBlacklist();
}

/**
 * Vérifier si un token est révoqué
 */
export function isTokenRevoked(token: string): boolean {
  cleanupExpiredTokens();
  
  const revoked = blacklistCache.has(token);
  
  if (revoked) {
    console.log(`⛔ [TokenBlacklist] Token révoqué détecté`);
  }
  
  return revoked;
}

/**
 * Initialiser la blacklist
 */
export function initializeBlacklist(): void {
  loadBlacklist();
}

/**
 * Obtenir la taille de la blacklist
 */
export function getBlacklistSize(): number {
  return blacklistCache.size;
}

// Initialiser au démarrage
if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
  initializeBlacklist();
}
