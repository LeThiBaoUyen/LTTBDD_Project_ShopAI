import { apiClient } from "./api-client";
import { Review, CreateReviewRequest } from "@/types/review";

class ReviewService {
  async getProductReviews(productId: string): Promise<Review[]> {
    return apiClient.request<Review[]>(`/reviews/product/${productId}`, {
      method: "GET",
    });
  }

  async createReview(data: CreateReviewRequest): Promise<Review> {
    return apiClient.request<Review>("/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async markHelpful(reviewId: string): Promise<void> {
    return apiClient.request<void>(`/reviews/${reviewId}/helpful`, {
      method: "PATCH",
    });
  }
}

export const reviewService = new ReviewService();
