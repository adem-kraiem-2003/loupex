'use client';

import { SessionProvider } from 'next-auth/react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider 
      // Rafraîchir la session toutes les 5 minutes
      refetchInterval={5 * 60}
      // Rafraîchir quand la fenêtre reprend le focus
      refetchOnWindowFocus={true}
    >
      {children}
    </SessionProvider>
  );
}