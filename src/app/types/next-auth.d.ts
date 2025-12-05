// types/next-auth.d.ts
import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface User {
    id?: string;
    role?: 'USER' | 'SUPER_ADMIN';
    firstName?: string;
    lastName?: string;
  }
  
  interface Session {
    user: {
      id?: string;
      role?: 'USER' | 'SUPER_ADMIN';
      firstName?: string;
      lastName?: string;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'USER' | 'SUPER_ADMIN';
    firstName?: string;
    lastName?: string;
    loginTime?: number;
    exp?: number;  // Timestamp d'expiration
    iat?: number;  // Timestamp de création
  }
}