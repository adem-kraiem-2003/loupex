'use client';

import { useState, useEffect } from 'react';

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: string;
}

export function useUser() {
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    // Récupérer les données utilisateur du localStorage
    const storedData = localStorage.getItem('userSession');
    if (storedData) {
      setUserData(JSON.parse(storedData));
    }
  }, []);

  // Fonction pour formater le nom d'affichage
  const displayName = userData ? (
    userData.firstName && userData.lastName 
      ? `${userData.firstName} ${userData.lastName}`
      : userData.name || userData.email
  ) : 'Connexion';

  return {
    user: userData,
    displayName,
  };
}