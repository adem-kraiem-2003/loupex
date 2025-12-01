'use client';

import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function SuccessScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="container mx-auto max-w-md">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Commande confirmée !</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Merci pour votre commande. Nous vous contacterons bientôt pour organiser la livraison.
          </p>
          
          <div className="space-y-3">
            <Link 
              href="/home" 
              className="block w-full bg-gray-900 text-white px-8 py-4 rounded-xl 
                hover:bg-gray-800 transition-all duration-300 font-semibold shadow-lg 
                hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Retour à l&apos;accueil
            </Link>
            <Link 
              href="/collection" 
              className="block w-full bg-white border-2 border-gray-900 text-gray-900 px-8 py-4 
                rounded-xl hover:bg-gray-900 hover:text-white transition-all duration-300 font-semibold"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
