import { FormData, FormErrors } from './checkout.types';

export const validateForm = (form: FormData): { isValid: boolean; errors: FormErrors } => {
  let isValid = true;
  const errors: FormErrors = {
    nom: '',
    prenom: '',
    telephone: '',
    telephoneConfirm: '',
    gouvernorat: '',
    ville: '',
    adresse: '',
  };

  if (form.nom.length < 2) {
    errors.nom = 'Le nom doit contenir au moins 2 caractères';
    isValid = false;
  }

  if (form.prenom.length < 2) {
    errors.prenom = 'Le prénom doit contenir au moins 2 caractères';
    isValid = false;
  }

  const phoneRegex = /^[0-9]{8}$/;
  if (!phoneRegex.test(form.telephone)) {
    errors.telephone = 'Le numéro doit contenir exactement 8 chiffres';
    isValid = false;
  }

  if (!phoneRegex.test(form.telephoneConfirm)) {
    errors.telephoneConfirm = 'Le numéro doit contenir exactement 8 chiffres';
    isValid = false;
  }

  if (form.telephone !== form.telephoneConfirm) {
    errors.telephoneConfirm = 'Les numéros de téléphone ne correspondent pas';
    isValid = false;
  }

  if (!form.gouvernorat) {
    errors.gouvernorat = 'Veuillez sélectionner un gouvernorat';
    isValid = false;
  }

  if (!form.ville) {
    errors.ville = 'Veuillez sélectionner une ville';
    isValid = false;
  }

  if (form.adresse.length < 10) {
    errors.adresse = 'L\'adresse doit contenir au moins 10 caractères';
    isValid = false;
  }

  return { isValid, errors };
};