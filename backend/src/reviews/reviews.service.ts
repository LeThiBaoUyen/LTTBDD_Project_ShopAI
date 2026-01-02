import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(@InjectModel(Review.name) private reviewModel: Model<Review>) {}

  async create(
    createReviewDto: CreateReviewDto,
    userId: string,
  ): Promise<Review> {
    const review = new this.reviewModel({
      ...createReviewDto,
      userId,
    });

    return review.save();
  }

  async findByProduct(productId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ productId })
      .sort({ createdAt: -1 })
      .populate('userId', 'fullName avatar')
      .exec();
  }

  async findByUser(userId: string): Promise<Review[]> {
    return this.reviewModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async getProductRating(productId: string): Promise<any> {
    const stats = await this.reviewModel.aggregate([
      { $match: { productId: productId } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    return stats[0] || { averageRating: 0, totalReviews: 0 };
  }

  async updateHelpful(reviewId: string): Promise<Review> {
    const updated = await this.reviewModel
      .findByIdAndUpdate(reviewId, { $inc: { helpfulCount: 1 } }, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(`Review with ID ${reviewId} not found`);
    }

    return updated;
  }
}
