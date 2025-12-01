import { getSession } from 'next-auth/react';
import { logger } from './logger';

export const getUserRole = async () => {
    try {
        const session = await getSession();
        if (!session?.user?.email) return null;

        const response = await fetch('/api/auth/user', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: session.user.email })
        });

        const data = await response.json();
        return data.role;
    } catch (error) {
        logger.error('Fetch user role failed', error, '[Auth]');
        return null;
    }
};