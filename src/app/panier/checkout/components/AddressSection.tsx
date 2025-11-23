
import { MapPin } from 'lucide-react';
import { FormData, FormErrors } from '../checkout.types';
import { GOUVERNORATS } from '../gouvernorats';

interface AddressSectionProps {
  form: FormData;
  errors: FormErrors;
  isLoading: boolean;
  onChange: (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => void;
}

export default function AddressSection({ 
  form, 
  errors, 
  isLoading, 
  onChange 
}: AddressSectionProps) {
  return (
    <div className="border-b pb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
          2
        </div>
        <MapPin className="w-5 h-5" />
        Adresse de livraison
      </h2>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block mb-2 font-medium text-gray-700 text-sm">Gouvernorat *</label>
          <select
            name="gouvernorat"
            value={form.gouvernorat}
            onChange={onChange}
            required
            disabled={isLoading}
            className={`w-full border ${errors.gouvernorat ? 'border-red-500' : 'border-gray-300'} 
              rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
          >
            <option value="">Sélectionnez un gouvernorat</option>
            {Object.keys(GOUVERNORATS).map((gov) => (
              <option key={gov} value={gov}>{gov}</option>
            ))}
          </select>
          {errors.gouvernorat && <p className="text-red-500 text-xs mt-1">{errors.gouvernorat}</p>}
        </div>

        <div>
          <label className="block mb-2 font-medium text-gray-700 text-sm">Ville *</label>
          <select
            name="ville"
            value={form.ville}
            onChange={onChange}
            required
            disabled={isLoading || !form.gouvernorat}
            className={`w-full border ${errors.ville ? 'border-red-500' : 'border-gray-300'} 
              rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
              focus:border-transparent transition-all 
              ${isLoading || !form.gouvernorat ? 'bg-gray-100' : ''}`}
          >
            <option value="">Sélectionnez une ville</option>
            {form.gouvernorat && GOUVERNORATS[form.gouvernorat as keyof typeof GOUVERNORATS]?.map((ville) => (
              <option key={ville} value={ville}>{ville}</option>
            ))}
          </select>
          {errors.ville && <p className="text-red-500 text-xs mt-1">{errors.ville}</p>}
        </div>
      </div>

      <div>
        <label className="block mb-2 font-medium text-gray-700 text-sm">
          Adresse détaillée *
        </label>
        <textarea
          name="adresse"
          value={form.adresse}
          onChange={onChange}
          required
          rows={3}
          disabled={isLoading}
          placeholder="Rue, numéro, étage, appartement..."
          className={`w-full border ${errors.adresse ? 'border-red-500' : 'border-gray-300'} 
            rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900 
            focus:border-transparent transition-all ${isLoading ? 'bg-gray-100' : ''}`}
        />
        {errors.adresse && <p className="text-red-500 text-xs mt-1">{errors.adresse}</p>}
      </div>
    </div>
  );
}
