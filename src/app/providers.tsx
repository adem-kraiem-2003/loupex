// src/app/providers.tsx
'use client';

import * as React from 'react';
import { NextUIProvider } from '@nextui-org/react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
      {/* NextThemesProvider injecte la classe 'dark' ou 'light' sur la balise HTML.
        - attribute="class": signifie qu'il ajoutera/retirera la classe 'dark' sur l'élément spécifié (ici, 'html').
        - defaultTheme="light": définit le thème par défaut pour le SSR.
        - enableSystem: permet au thème de suivre les préférences du système (OS).
      */}
      <NextThemesProvider attribute="class" defaultTheme="light" enableSystem>
        {children}
      </NextThemesProvider>
    </NextUIProvider>
  );
}