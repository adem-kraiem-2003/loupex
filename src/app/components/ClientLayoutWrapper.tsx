"use client";

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Header from './header';

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isIntroPage = pathname === '/';
  const isAdminPage = pathname?.startsWith('/admin');

  // ✅ Gestion du scroll après navigation et rechargement
  useEffect(() => {
    // Désactiver la restauration automatique du navigateur
    // C'est CRUCIAL pour éviter les conflits de layout shift
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Forcer le scroll vers le haut immédiatement
    // Cela évite les clignotements lors du rechargement
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      {!isIntroPage && !isAdminPage && <Header />}
      {children}
    </>
  );
}