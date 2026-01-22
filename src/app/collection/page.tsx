'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CategorySkeleton from '../components/CategorySkeleton';

/**
 * Page Collection - Redirection vers le catalogue générique
 * 
 * Cette page redirige vers /catalogue (toute la collection)
 * Permet de conserver l'URL /collection pour la compatibilité
 */
export default function CollectionPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/catalogue');
  }, [router]);

  return <CategorySkeleton />;
}