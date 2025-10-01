import { getSession } from 'next-auth/react';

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
        console.error('Error fetching user role:', error);
        return null;
    }
};