export interface FormData {
  nom: string;
  prenom: string;
  telephone: string;
  gouvernorat: string;
  ville: string;
  adresse: string;
  paiement: string;
}

export interface FormErrors {
  nom: string;
  prenom: string;
  telephone: string;
  gouvernorat: string;
  ville: string;
  adresse: string;
}

export interface CartItem {
  id: string;  // Changé de number à string
  title: string;
  price: number;
  quantity: number;
  imageUrl?: string;  // Ajouté pour correspondre avec CartProduct
  size?: string;
  color?: string;
}