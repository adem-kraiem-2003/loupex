'use client';

import React, { useMemo } from 'react';

interface SafeHTMLDisplayProps {
  html?: string;
  className?: string;
  as?: 'div' | 'p' | 'article' | 'section';
}

/**
 * Composant qui affiche du HTML de manière sûre en supprimant les scripts
 * Utilise DOMPurify si disponible, sinon une sanitization basique
 */
const SafeHTMLDisplay: React.FC<SafeHTMLDisplayProps> = ({ 
  html = '', 
  className = '',
  as: Component = 'div'
}) => {
  const sanitizedHTML = useMemo(() => {
    if (!html || typeof html !== 'string') {
      return '';
    }

    // Supprimer les scripts et on* attributes
    let clean = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/\s*on\w+\s*=\s*["']?[^"']*["']?/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/<(iframe|embed|object)[^>]*>.*?<\/\1>/gi, '');

    // Essayer d'utiliser DOMPurify si disponible
    try {
      if (typeof window !== 'undefined' && (window as any).DOMPurify) {
        clean = (window as any).DOMPurify.sanitize(clean, {
          ALLOWED_TAGS: ['b', 'i', 'strong', 'em', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'a'],
          ALLOWED_ATTR: ['href', 'title', 'target', 'rel', 'class'],
        });
      }
    } catch (e) {
      console.warn('DOMPurify error:', e);
    }

    return clean;
  }, [html]);

  // Si le contenu est vide après sanitization, retourner null
  if (!sanitizedHTML.trim()) {
    return null;
  }

  return React.createElement(
    Component,
    {
      className,
      dangerouslySetInnerHTML: { __html: sanitizedHTML },
    }
  );
};

export default SafeHTMLDisplay;
