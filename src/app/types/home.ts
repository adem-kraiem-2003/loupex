export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  brand?: string;
  description?: string;
  category?: string;
}

export interface HomeData {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}

export interface HomeState extends HomeData {
  isLoading: boolean;
  error: string | null;
}
