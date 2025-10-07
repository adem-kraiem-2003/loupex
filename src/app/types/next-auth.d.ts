// types/next-auth.d.ts
import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface User {
    role?: 'USER' | 'SUPER_ADMIN';
    firstName?: string;
    lastName?: string;
  }
  
  interface Session {
    user: {
      role?: 'USER' | 'SUPER_ADMIN';
      firstName?: string;
      lastName?: string;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: 'USER' | 'SUPER_ADMIN';
    firstName?: string;
    lastName?: string;
  }
}