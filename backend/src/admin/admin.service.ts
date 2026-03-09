import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { Product } from '../products/schemas/product.schema';
import { Order } from '../orders/schemas/order.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
  ) {}

  async getStats() {
    const totalUsers = await this.userModel.countDocuments();
    const totalProducts = await this.productModel.countDocuments();
    const totalOrders = await this.orderModel.countDocuments();
    const totalRevenue = await this.orderModel.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, sum: { $sum: '$totalPrice' } } },
    ]);
    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue[0]?.sum || 0,
    };
  }

  async getAllUsers() {
    return this.userModel.find().exec();
  }

  async getAllProducts() {
    return this.productModel.find().exec();
  }

  async approveProduct(id: string) {
    return this.productModel.findByIdAndUpdate(id, { approved: true }, { new: true });
  }

  async deleteProduct(id: string) {
    return this.productModel.findByIdAndDelete(id);
  }

  async deleteUser(id: string) {
    return this.userModel.findByIdAndDelete(id);
  }
}
