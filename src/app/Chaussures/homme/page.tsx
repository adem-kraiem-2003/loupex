'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CategorySkeleton from '../../components/CategorySkeleton';

/**
 * Page Chaussures Homme - Redirection vers la page principale
 * 
 * Cette page redirige vers /Chaussures?genre=homme
 * Permet de conserver l'URL /Chaussures/homme pour la compatibilité SEO
 */
export default function ChaussuresHommePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/Chaussures?genre=homme');
  }, [router]);

  return <CategorySkeleton />;
}
