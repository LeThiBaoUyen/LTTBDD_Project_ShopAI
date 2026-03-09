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
  // Lấy chi tiết đơn hàng kèm thông tin khách hàng
  async findOrderWithCustomer(id: string): Promise<any> {
    const order = await this.orderModel.findById(id).populate('buyerId').exec();
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    // Trả về cả thông tin khách hàng
    return {
      ...order.toObject(),
      customer: order.buyerId,
    };
  }
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private productsService: ProductsService,
  ) {}

  async create(
    createOrderDto: CreateOrderDto,
    buyerId?: string,
  ): Promise<Order> {
    // Tạo đơn hàng từ multiple items (Checkout)
    const order = new this.orderModel({
      buyerId: buyerId || null,
      buyerName: createOrderDto.buyerName,
      phone: createOrderDto.phone,
      items: createOrderDto.items,
      totalPrice: createOrderDto.totalPrice,
      status: OrderStatus.PENDING,
      paymentMethod: createOrderDto.paymentMethod || 'cash',
      paid: createOrderDto.paymentMethod === 'cash' ? false : true, // Card = paid immediately (mock)
      deliveryAddress: createOrderDto.deliveryAddress,
      notes: createOrderDto.notes,
    });

    return order.save();
  }

  async findAll(): Promise<Order[]> {
    return this.orderModel.find().sort({ createdAt: -1 }).exec();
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
    // For future use - stats are not currently tracked
    return { totalOrders: 0, totalRevenue: 0, averageOrderValue: 0 };
  }

  async findPlacedOrders(buyerId: string): Promise<Order[]> {
    return this.orderModel
      .find({
        buyerId,
        status: {
          $in: [
            OrderStatus.PROCESSING,
            OrderStatus.SHIPPED,
            OrderStatus.DELIVERED,
          ],
        },
      })
      .sort({ createdAt: -1 })
      .exec();
  }
}
