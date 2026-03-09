import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    sellerId: string,
    sellerName?: string,
  ): Promise<Product> {
    // Nếu không có ảnh, tạo placeholder ảnh hợp lệ từ picsum.photos
    const images = createProductDto.images?.length
      ? createProductDto.images
      : [
          `https://picsum.photos/seed/${createProductDto.name.replace(/[^a-zA-Z0-9]/g, '')}/300/300`,
        ];

    const createdProduct = new this.productModel({
      ...createProductDto,
      images,
      sellerId,
      rating: 0,
      reviewCount: 0,
      isActive: true,
    });

    return createdProduct.save();
  }

  async getCategories(): Promise<string[]> {
    // Get distinct categories from products
    return this.productModel.distinct('category', { isActive: true });
  }

  async findAll(search?: string, category?: string): Promise<Product[]> {
    const query: any = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      query.category = category;
    }

    return this.productModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async findBySeller(sellerId: string): Promise<Product[]> {
    return this.productModel
      .find({ sellerId, isActive: true })
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    userId: string,
  ): Promise<Product> {
    const product = await this.productModel.findById(id).exec();

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    if (product.sellerId.toString() !== userId) {
      throw new ForbiddenException('You can only update your own products');
    }

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateProductDto, { new: true })
      .exec();

    if (!updatedProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return updatedProduct;
  }

  async remove(id: string, userId: string): Promise<void> {
    const product = await this.productModel.findById(id).exec();

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    if (product.sellerId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.productModel.findByIdAndDelete(id).exec();
  }

  async getRecommendations(limit: number = 10): Promise<Product[]> {
    return this.productModel
      .find({ isActive: true })
      .sort({ rating: -1, reviewCount: -1 })
      .limit(limit)
      .exec();
  }

  async updateRating(
    productId: string,
    newRating: number,
    reviewCount: number,
  ): Promise<void> {
    await this.productModel
      .findByIdAndUpdate(
        productId,
        { rating: newRating, reviewCount },
        { new: true },
      )
      .exec();
  }
}
