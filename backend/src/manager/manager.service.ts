import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from '../products/schemas/product.schema';
import { User } from '../users/schemas/user.schema';
import { Order } from '../orders/schemas/order.schema';
import { OrderStatus } from '../common/enums/order-status.enum';

@Injectable()
export class ManagerService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
  ) {}

  private normalizeStringArray(value: unknown): string[] {
    if (Array.isArray(value)) {
      return value
        .map(v => String(v).trim())
        .filter(Boolean);
    }

    if (typeof value === 'string') {
      return value
        .split(',')
        .map(v => v.trim())
        .filter(Boolean);
    }

    return [];
  }

  private sanitizeProductPayload(payload: any) {
    return {
      ...payload,
      price: Number(payload?.price ?? 0),
      stock: Number(payload?.stock ?? 0),
      images: this.normalizeStringArray(payload?.images),
      availableSizes: this.normalizeStringArray(payload?.availableSizes),
      availableColors: this.normalizeStringArray(payload?.availableColors),
    };
  }

  // Thêm sản phẩm
  async addProduct(productDto: any, user: any) {
    const payload = this.sanitizeProductPayload(productDto);

    if (!payload.name || !payload.description || !payload.category) {
      throw new BadRequestException('Thiếu thông tin sản phẩm bắt buộc');
    }

    const product = new this.productModel({
      ...payload,
      sellerId: user.userId,
    });
    return product.save();
  }

  // Quản lý sản phẩm
  async getAllProducts() {
    return this.productModel.find().sort({ createdAt: -1 }).exec();
  }

  async updateProduct(id: string, productDto: any) {
    const payload = this.sanitizeProductPayload(productDto);
    return this.productModel
      .findByIdAndUpdate(id, payload, { new: true })
      .exec();
  }

  async deleteProduct(id: string) {
    return this.productModel.findByIdAndDelete(id).exec();
  }

  // Quản lý tài khoản user
  async getAllUsers() {
    return this.userModel
      .find()
      .select('-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateUser(id: string, userDto: any) {
    const updatePayload = {
      fullName: userDto?.fullName,
      email: userDto?.email,
      phone: userDto?.phone,
      address: userDto?.address,
      role: userDto?.role,
      isActive: userDto?.isActive,
    };

    return this.userModel
      .findByIdAndUpdate(id, updatePayload, { new: true })
      .select('-password')
      .exec();
  }

  async deleteUser(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  // Quản lý trạng thái đơn hàng
  async getAllOrders() {
    return this.orderModel
      .find()
      .populate('buyerId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getOrderDetail(id: string) {
    const order = await this.orderModel
      .findById(id)
      .populate('buyerId', 'fullName email phone address')
      .exec();

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    return order;
  }

  async updateOrderStatus(id: string, statusDto: any) {
    const validStatuses = Object.values(OrderStatus);
    if (!validStatuses.includes(statusDto?.status)) {
      throw new BadRequestException('Trạng thái đơn hàng không hợp lệ');
    }

    return this.orderModel
      .findByIdAndUpdate(id, { status: statusDto.status }, { new: true })
      .exec();
  }
}
