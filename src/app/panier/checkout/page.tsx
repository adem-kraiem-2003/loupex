'use client';

import { useState } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { CreditCard } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, totalAmount, clearCart } = useCart(); // Ajout de clearCart
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    adresse: '',
    paiement: 'livraison',
  });
  const [errors, setErrors] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    adresse: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Ajout d'un état de chargement

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      nom: '',
      prenom: '',
      telephone: '',
      adresse: '',
    };

    if (form.nom.length < 2) {
      newErrors.nom = 'Le nom doit contenir au moins 2 caractères';
      isValid = false;
    }

    if (form.prenom.length < 2) {
      newErrors.prenom = 'Le prénom doit contenir au moins 2 caractères';
      isValid = false;
    }

    const phoneRegex = /^[0-9]{8}$/;
    if (!phoneRegex.test(form.telephone)) {
      newErrors.telephone = 'Le numéro doit contenir exactement 8 chiffres';
      isValid = false;
    }

    if (form.adresse.length < 10) {
      newErrors.adresse = 'L\'adresse doit contenir au moins 10 caractères';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'telephone') {
      // Ne permettre que les chiffres
      const numericValue = value.replace(/[^0-9]/g, '').slice(0, 8);
      setForm({ ...form, [name]: numericValue });
    } else {
      setForm({ ...form, [name]: value });
    }
    
    // Effacer l'erreur lorsque l'utilisateur commence à taper
    setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Vérifier que le panier n'est pas vide
    if (cart.length === 0) {
      alert('Votre panier est vide');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerInfo: {
            ...form,
            telephone: `+216${form.telephone}` // Ajouter le préfixe lors de l'envoi
          },
          items: cart,
          totalAmount
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la création de la commande');
      }

      // ✅ VIDER LE PANIER après succès de la commande
      clearCart();
      
      // Réinitialiser le formulaire (optionnel)
      setForm({
        nom: '',
        prenom: '',
        telephone: '',
        adresse: '',
        paiement: 'livraison',
      });
      
      setSubmitted(true);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Une erreur est survenue lors de la création de la commande');
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-lg text-center">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          {/* Icône de succès */}
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Commande confirmée !</h1>
          <p className="text-gray-700 mb-8">
            Merci pour votre commande. Nous vous contacterons bientôt pour organiser la livraison.
          </p>
          
          <div className="space-y-3">
            <a 
              href="/" 
              className="inline-block w-full bg-gray-900 text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
              Retour à l'accueil
            </a>
            <a 
              href="/products" 
              className="inline-block w-full bg-white border-2 border-gray-900 text-gray-900 px-8 py-3 rounded-xl hover:bg-gray-900 hover:text-white transition-colors font-medium"
            >
              Continuer mes achats
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Vérifier si le panier est vide
  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-lg text-center">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Panier vide</h1>
          <p className="text-gray-700 mb-8">
            Votre panier est vide. Ajoutez des produits avant de passer commande.
          </p>
          <a 
            href="/products" 
            className="inline-block bg-gray-900 text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition-colors font-medium"
          >
            Voir nos produits
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <h1 className="text-2xl font-bold mb-8">Finaliser ma commande</h1>
      
      {/* Résumé de la commande */}
      <div className="bg-gray-50 p-4 rounded-xl mb-6">
        <h3 className="font-semibold mb-2">Résumé de votre commande</h3>
        <div className="space-y-1 text-sm">
          {cart.map((item) => (
            <div key={`${item.id}-${item.size}-${item.color}`} className="flex justify-between">
              <span>{item.title} {item.size ? `(${item.size})` : ''} {item.color ? `- ${item.color}` : ''}</span>
              <span>{item.quantity} × {item.price.toFixed(2)} TND</span>
            </div>
          ))}
          <div className="border-t pt-2 font-semibold flex justify-between">
            <span>Total:</span>
            <span>{totalAmount.toFixed(2)} TND</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl shadow-lg">
        <div>
          <label className="block mb-2 font-medium">Nom</label>
          <input
            type="text"
            name="nom"
            value={form.nom}
            onChange={handleChange}
            required
            disabled={isLoading}
            className={`w-full border ${errors.nom ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 ${isLoading ? 'bg-gray-100' : ''}`}
          />
          {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Prénom</label>
          <input
            type="text"
            name="prenom"
            value={form.prenom}
            onChange={handleChange}
            required
            disabled={isLoading}
            className={`w-full border ${errors.prenom ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 ${isLoading ? 'bg-gray-100' : ''}`}
          />
          {errors.prenom && <p className="text-red-500 text-sm mt-1">{errors.prenom}</p>}
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Numéro de téléphone</label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
              +216
            </span>
            <input
              type="tel"
              name="telephone"
              value={form.telephone}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="12345678"
              className={`w-full border ${errors.telephone ? 'border-red-500' : 'border-gray-300'} rounded-r-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 ${isLoading ? 'bg-gray-100' : ''}`}
            />
          </div>
          {errors.telephone && <p className="text-red-500 text-sm mt-1">{errors.telephone}</p>}
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Adresse de livraison</label>
          <textarea
            name="adresse"
            value={form.adresse}
            onChange={handleChange}
            required
            rows={3}
            disabled={isLoading}
            className={`w-full border ${errors.adresse ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 ${isLoading ? 'bg-gray-100' : ''}`}
          />
          {errors.adresse && <p className="text-red-500 text-sm mt-1">{errors.adresse}</p>}
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Méthode de paiement</label>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="paiement"
              value="livraison"
              checked={form.paiement === 'livraison'}
              readOnly
              disabled={isLoading}
              className="accent-gray-900"
            />
            <span>Paiement à la livraison</span>
          </div>
        </div>
        
        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden ${
              isLoading 
                ? 'bg-gray-400 text-white cursor-not-allowed' 
                : 'bg-black text-white hover:bg-gray-800 active:scale-95 active:bg-gray-900'
            }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Traitement en cours...
              </>
            ) : (
              <>
                {/* Version mobile - icône toujours visible */}
                <CreditCard size={18} className="md:hidden mr-2 flex-shrink-0" />
                
                {/* Version desktop - icône avec effet hover */}
                <CreditCard 
                  size={18} 
                  className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
                />
                
                {/* Texte centré */}
                <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">
                  Confirmer la commande ({totalAmount.toFixed(2)} TND)
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}