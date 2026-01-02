import { Injectable } from '@nestjs/common';
import { OrdersService } from '../orders/orders.service';
import { OrderStatus } from '../common/enums/order-status.enum';

@Injectable()
export class AnalyticsService {
  constructor(private ordersService: OrdersService) {}

  async getSellerAnalytics(sellerId: string) {
    const orders = await this.ordersService.findBySeller(sellerId);

    const totalOrders = orders.length;
    const completedOrders = orders.filter(
      (o) => o.status === OrderStatus.DELIVERED,
    ).length;
    const totalRevenue = orders
      .filter((o) => o.status === OrderStatus.DELIVERED)
      .reduce((sum, order) => sum + order.totalPrice, 0);

    const pendingOrders = orders.filter(
      (o) => o.status === OrderStatus.PENDING,
    ).length;
    const processingOrders = orders.filter(
      (o) => o.status === OrderStatus.PROCESSING,
    ).length;

    // Sales by month (simple implementation)
    const currentMonth = new Date().getMonth();
    const monthlySales = orders
      .filter((o) => o.createdAt.getMonth() === currentMonth)
      .reduce((sum, order) => sum + order.totalPrice, 0);

    return {
      totalOrders,
      completedOrders,
      totalRevenue,
      pendingOrders,
      processingOrders,
      monthlySales,
      averageOrderValue: totalOrders > 0 ? totalRevenue / completedOrders : 0,
    };
  }

  async getRevenueByPeriod(
    sellerId: string,
    period: 'week' | 'month' | 'year',
  ) {
    const orders = await this.ordersService.findBySeller(sellerId);
    const now = new Date();

    const filteredOrders = orders.filter((order) => {
      const orderDate = order.createdAt;
      if (period === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= weekAgo;
      } else if (period === 'month') {
        return (
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear()
        );
      } else {
        return orderDate.getFullYear() === now.getFullYear();
      }
    });

    const revenue = filteredOrders
      .filter((o) => o.status === OrderStatus.DELIVERED)
      .reduce((sum, order) => sum + order.totalPrice, 0);

    return { period, revenue, orderCount: filteredOrders.length };
  }
}
