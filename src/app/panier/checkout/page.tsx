// ==================== FICHIER 11: app/checkout/page.tsx ====================
'use client';

import { useState } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { logger } from '../../lib/logger';
import { API_ROUTES, apiPost } from '@/app/lib/api-routes';
import { FormData, FormErrors } from './checkout.types';
import { validateForm } from './validation';
import PersonalInfoSection from './components/PersonalInfoSection';
import AddressSection from './components/AddressSection';
import PaymentMethodSection from './components/PaymentMethodSection';
import OrderSummary from './components/OrderSummary';
import SuccessScreen from './components/SuccessScreen';
import EmptyCart from './components/EmptyCart';

export default function CheckoutPage() {
  const { cart, totalAmount, clearCart } = useCart();
  const [form, setForm] = useState<FormData>({
    nom: '',
    prenom: '',
    telephone: '',
    telephoneConfirm: '',
    gouvernorat: '',
    ville: '',
    adresse: '',
    paiement: 'livraison',
  });
  const [errors, setErrors] = useState<FormErrors>({
    nom: '',
    prenom: '',
    telephone: '',
    telephoneConfirm: '',
    gouvernorat: '',
    ville: '',
    adresse: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    
    if (name === 'telephone' || name === 'telephoneConfirm') {
      const numericValue = value.replace(/[^0-9]/g, '').slice(0, 8);
      setForm({ ...form, [name]: numericValue });
    } else if (name === 'gouvernorat') {
      setForm({ ...form, gouvernorat: value, ville: '' });
    } else {
      setForm({ ...form, [name]: value });
    }
    
    setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { isValid, errors: validationErrors } = validateForm(form);
    
    if (!isValid) {
      setErrors(validationErrors);
      // Scroll vers la première erreur
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (cart.length === 0) {
      alert('Votre panier est vide');
      return;
    }

    setIsLoading(true);

    try {
      // ✅ apiPost retourne directement les données JSON (throw si erreur)
      const response = await apiPost(API_ROUTES.ORDERS.CREATE(), {
        customerInfo: {
          nom: form.nom,
          prenom: form.prenom,
          telephone: `+216${form.telephone}`,
          adresse: `${form.adresse}, ${form.ville}, ${form.gouvernorat}`,
          paiement: form.paiement
        },
        items: cart,
        totalAmount
      });

      // ✅ Si on arrive ici, la commande a réussi (apiPost throw si erreur)
      if (response) {
        clearCart();
        setForm({
          nom: '',
          prenom: '',
          telephone: '',
          telephoneConfirm: '',
          gouvernorat: '',
          ville: '',
          adresse: '',
          paiement: 'livraison',
        });
        
        setSubmitted(true);
        // Scroll vers le haut pour voir le message de succès
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      logger.error('Create order failed', error, '[Checkout]');
      alert('Une erreur est survenue lors de la création de la commande');
    } finally {
      setIsLoading(false);
    }
  };

  // États de rendu conditionnels
  if (submitted) {
    return <SuccessScreen />;
  }

  if (cart.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Finaliser ma commande
          </h1>
          <p className="text-gray-600">
            Complétez vos informations pour recevoir votre commande
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Formulaire - ✅ CORRECTION : Ajout de l'ID "checkout-form" */}
          <div className="md:col-span-2">
            <form 
              id="checkout-form"
              onSubmit={handleSubmit} 
              className="bg-white p-6 md:p-8 rounded-2xl shadow-lg space-y-6"
            >
              <PersonalInfoSection 
                form={form}
                errors={errors}
                isLoading={isLoading}
                onChange={handleChange}
              />

              <AddressSection
                form={form}
                errors={errors}
                isLoading={isLoading}
                onChange={handleChange}
              />

              

              <PaymentMethodSection isLoading={isLoading} />
            </form>
          </div>

          <div className="md:col-span-1">
            <OrderSummary
              cart={cart}
              totalAmount={totalAmount}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
