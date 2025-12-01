
import { FormData, FormErrors } from '../checkout.types';

interface PersonalInfoSectionProps {
  form: FormData;
  errors: FormErrors;
  isLoading: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PersonalInfoSection({ 
  form, 
  errors, 
  isLoading, 
  onChange 
}: PersonalInfoSectionProps) {
  return (
    <div className="border-b pb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
          1
        </div>
        Informations personnelles
      </h2>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-2 font-medium text-gray-700 text-sm">Nom *</label>
          <input
            type="text"
            name="nom"
            value={form.nom}
            onChange={onChange}
            required
            disabled={isLoading}
            placeholder="Votre nom"
            className={`w-full border ${errors.nom ? 'border-red-500' : 'border-gray-300'} 
              rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
          />
          {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
        </div>
        
        <div>
          <label className="block mb-2 font-medium text-gray-700 text-sm">Prénom *</label>
          <input
            type="text"
            name="prenom"
            value={form.prenom}
            onChange={onChange}
            required
            disabled={isLoading}
            placeholder="Votre prénom"
            className={`w-full border ${errors.prenom ? 'border-red-500' : 'border-gray-300'} 
              rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
          />
          {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
        </div>
      </div>

      <div className="mt-4">
        <label className="block mb-2 font-medium text-gray-700 text-sm">
          Numéro de téléphone *
        </label>
        <div className="flex">
          <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 
            border-gray-300 bg-gray-50 text-gray-600 font-medium">
            +216
          </span>
          <input
            type="tel"
            name="telephone"
            value={form.telephone}
            onChange={onChange}
            required
            disabled={isLoading}
            placeholder="12345678"
            className={`w-full border ${errors.telephone ? 'border-red-500' : 'border-gray-300'} 
              rounded-r-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
          />
        </div>
        {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone}</p>}
      </div>

      <div className="mt-4">
        <label className="block mb-2 font-medium text-gray-700 text-sm">
          Confirmer le numéro de téléphone *
        </label>
        <div className="flex">
          <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 
            border-gray-300 bg-gray-50 text-gray-600 font-medium">
            +216
          </span>
          <input
            type="tel"
            name="telephoneConfirm"
            value={form.telephoneConfirm}
            onChange={onChange}
            required
            disabled={isLoading}
            placeholder="12345678"
            className={`w-full border ${errors.telephoneConfirm ? 'border-red-500' : 'border-gray-300'} 
              rounded-r-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
          />
        </div>
        {errors.telephoneConfirm && <p className="text-red-500 text-xs mt-1">{errors.telephoneConfirm}</p>}
      </div>
    </div>
  );
}
