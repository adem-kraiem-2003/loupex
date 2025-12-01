
// src/app/admin/users/page.tsx (si c'est une page)
// ou src/app/components/AdminUsers.tsx (si c'est un composant réutilisable)

'use client';

import { useEffect, useState } from 'react';
import { Users as UsersIcon, Loader2, AlertCircle } from 'lucide-react'; // Renommé Users pour éviter un conflit
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

// Définir une interface pour vos données utilisateur
interface User {
  _id: string; // MongoDB ObjectId
  email: string;
  firstName?: string;
  lastName?: string;
  role?: 'USER' | 'ADMIN'; // Ou d'autres rôles que vous pourriez avoir
  // Ajoutez d'autres champs si vous les retournez depuis l'API et voulez les afficher
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        interface UsersResponse {
          data?: User[];
        }
        const data = await apiGet<UsersResponse | User[]>(API_ROUTES.AUTH.USER());
        const isApiResponse = (res: UsersResponse | User[]): res is UsersResponse => 
          !Array.isArray(res) && typeof res === 'object';
        setUsers(Array.isArray(data) ? data : (isApiResponse(data) ? data.data || [] : []));
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Une erreur inattendue est survenue.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[calc(100vh-64px)]"> {/* Ajustez la hauteur */}
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="ml-3 text-gray-700">Chargement des utilisateurs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <AlertCircle className="h-8 w-8 text-red-600" />
        <p className="ml-3 text-red-700">Erreur: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
          <UsersIcon className="h-7 w-7 mr-3 text-gray-700" />
          Gestion des utilisateurs ({users.length})
        </h1>

        {users.length === 0 ? (
          <p className="text-gray-600">Aucun utilisateur trouvé.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nom
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prénom
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rôle
                  </th>
                  {/* Ajoutez d'autres en-têtes si nécessaire */}
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.lastName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.firstName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${user.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                        {user.role || 'USER'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {/* Vous pouvez ajouter des boutons d'action ici, ex: Modifier, Supprimer */}
                      <a href="#" className="text-indigo-600 hover:text-indigo-900 mr-4">Modifier</a>
                      <a href="#" className="text-red-600 hover:text-red-900">Supprimer</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}