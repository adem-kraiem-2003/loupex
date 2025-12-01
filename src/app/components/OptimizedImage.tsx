import Image from 'next/image';
import { CSSProperties } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  quality?: number;
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Composant Image optimisé avec:
 * - Lazy loading par défaut
 * - WebP et AVIF support automatique
 * - Optimisations LCP pour images prioritaires
 */
export default function OptimizedImage({
  src,
  alt,
  priority = false,
  quality = 75,
  sizes,
  loading: userLoading,
  onLoad,
  onError,
  ...props
}: OptimizedImageProps) {
  // Pour les images prioritaires (LCP), configuration ultra-optimisée
  if (priority) {
    return (
      <Image
        src={src}
        alt={alt}
        priority={true}
        quality={quality}
        loading="eager"
        fetchPriority="high"
        decoding="sync"
        sizes={sizes || '100vw'}
        onLoad={onLoad}
        onError={onError}
        {...props}
      />
    );
  }

  // Images non-prioritaires avec lazy loading
  return (
    <Image
      src={src}
      alt={alt}
      quality={quality}
      loading={userLoading || 'lazy'}
      placeholder="blur"
      blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect fill='%23f3f4f6' width='100' height='100'/%3E%3C/svg%3E"
      sizes={sizes || '(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 50vw'}
      onLoad={onLoad}
      onError={onError}
      {...props}
    />
  );
}
