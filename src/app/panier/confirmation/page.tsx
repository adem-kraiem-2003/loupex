'use client';

import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function ConfirmationPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-lg text-center">
      <div className="mb-8 flex justify-center">
        <CheckCircle size={64} className="text-green-500" />
      </div>
      
      <h1 className="text-3xl font-bold mb-4">
        Merci pour votre commande !
      </h1>
      
      <p className="text-gray-600 mb-8">
        Votre commande a été enregistrée avec succès. Nous vous contacterons bientôt pour organiser la livraison.
      </p>
      
      <Link 
        href="/home"
        className="inline-block bg-gray-900 text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition-colors"
      >
        Retour à la boutique
      </Link>
    </div>
  );
}
