export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  image?: string; // Single image for display
  category: string;
  stock: number;
  sellerId: string;
  sellerName: string;
  rating: number;
  reviewCount: number;
  soldCount?: number;
  isActive: boolean;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  images?: string[];
  category: string;
  stock: number;
}
