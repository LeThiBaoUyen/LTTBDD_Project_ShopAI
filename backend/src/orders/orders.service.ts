import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from '../common/enums/order-status.enum';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private productsService: ProductsService,
  ) {}

  async create(
    createOrderDto: CreateOrderDto,
    buyerId: string,
  ): Promise<Order> {
    const product = await this.productsService.findOne(
      createOrderDto.productId.toString(),
    );

    if (product.stock < createOrderDto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    const order = new this.orderModel({
      buyerId,
      sellerId: product.sellerId,
      items: [
        {
          productId: product._id,
          productName: product.name,
          quantity: createOrderDto.quantity,
          price: product.price,
        },
      ],
      totalPrice: product.price * createOrderDto.quantity,
      status: OrderStatus.PENDING,
      deliveryAddress: createOrderDto.deliveryAddress,
    });

    return order.save();
  }

  async findByBuyer(buyerId: string): Promise<Order[]> {
    return this.orderModel.find({ buyerId }).sort({ createdAt: -1 }).exec();
  }

  async findBySeller(sellerId: string): Promise<Order[]> {
    return this.orderModel.find({ sellerId }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async updateStatus(
    id: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
    userId: string,
  ): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    // Only seller can update order status
    if (order.sellerId.toString() !== userId) {
      throw new BadRequestException('Only seller can update order status');
    }

    const updatedOrder = await this.orderModel
      .findByIdAndUpdate(
        id,
        { status: updateOrderStatusDto.status },
        { new: true },
      )
      .exec();

    if (!updatedOrder) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return updatedOrder;
  }

  async getOrderStats(sellerId: string): Promise<any> {
    const stats = await this.orderModel.aggregate([
      { $match: { sellerId: sellerId } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' },
          averageOrderValue: { $avg: '$totalPrice' },
        },
      },
    ]);

    return (
      stats[0] || { totalOrders: 0, totalRevenue: 0, averageOrderValue: 0 }
    );
  }
}
