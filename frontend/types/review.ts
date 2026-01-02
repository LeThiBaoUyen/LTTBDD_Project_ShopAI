export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  helpful: number;
  createdAt: Date;
}

export interface CreateReviewRequest {
  productId: string;
  rating: number;
  comment: string;
}
