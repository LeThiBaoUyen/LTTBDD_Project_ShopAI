export class Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  availableSizes: string[];
  availableColors: string[];
  category: string;
  stock: number;
  sellerId: string;
  sellerName: string;
  rating: number;
  reviewCount: number;
  soldCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
