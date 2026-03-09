import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from '../products/schemas/product.schema';
import { User } from '../users/schemas/user.schema';
import { Order } from '../orders/schemas/order.schema';

@Injectable()
export class ManagerService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
  ) {}

  // Thêm sản phẩm
  async addProduct(productDto: any, user: any) {
    // Gán sellerId là userId của manager
    const product = new this.productModel({
      ...productDto,
      sellerId: user.userId,
    });
    return product.save();
  }

  // Quản lý sản phẩm
  async getAllProducts() {
    return this.productModel.find().exec();
  }

  async updateProduct(id: string, productDto: any) {
    return this.productModel
      .findByIdAndUpdate(id, productDto, { new: true })
      .exec();
  }

  async deleteProduct(id: string) {
    return this.productModel.findByIdAndDelete(id).exec();
  }

  // Quản lý tài khoản user
  async getAllUsers() {
    return this.userModel.find().exec();
  }

  async updateUser(id: string, userDto: any) {
    return this.userModel.findByIdAndUpdate(id, userDto, { new: true }).exec();
  }

  async deleteUser(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  // Quản lý trạng thái đơn hàng
  async getAllOrders() {
    const orders = await this.orderModel.find().exec();
    console.log('ManagerService getAllOrders:', orders);
    return orders;
  }

  async updateOrderStatus(id: string, statusDto: any) {
    return this.orderModel
      .findByIdAndUpdate(id, { status: statusDto.status }, { new: true })
      .exec();
  }
}
