export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sizes: string[];
  colors: string[];
  images: Array<{ color: string; image: string }>;
  quantity: number;
  inStock: boolean;
  sku?: string;
  discount?: number;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
}

export interface FormData {
  name: string;
  description: string;
  price: string;
  category: string;
  brand: string;
  quantity: string;
  inStock: boolean;
  discount: string;
  featured: boolean;
}

export interface ColorObject {
  hex: string;
  name: string;
}
