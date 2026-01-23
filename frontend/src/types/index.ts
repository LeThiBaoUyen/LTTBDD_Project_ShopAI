export interface Product {
  id: string; // normalized id coming from backend
  _id?: string; // keep compatibility for existing usages
  name: string;
  description: string;
  price: number;
  image: string; // single image used for UI cards/detail
  images?: string[]; // raw array from backend
  availableSizes?: string[];
  availableColors?: string[];
  category?: string;
  stock: number;
  rating: number;
  reviews: number;
  seller?: string;
  sellerId?: string;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  cartKey: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}
