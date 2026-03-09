import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('orders')
export class OrdersController {
  // Manager: lấy tất cả đơn hàng
  @Get('manager-orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MANAGER)
  getManagerOrders() {
    return this.ordersService.findAll();
  }

  // Manager: xem chi tiết đơn hàng và thông tin khách hàng
  @Get('manager-orders/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MANAGER)
  async getManagerOrderDetail(@Param('id') id: string) {
    return this.ordersService.findOrderWithCustomer(id);
  }

  // Manager: cập nhật trạng thái đơn hàng
  @Patch('manager-orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MANAGER)
  async updateManagerOrderStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.updateStatus(
      id,
      updateOrderStatusDto,
      user.userId,
    );
  }
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto, @CurrentUser() user?: any) {
    // Nếu có user đăng nhập, lấy buyerId từ token
    const buyerId = user?.userId || null;
    return this.ordersService.create(createOrderDto, buyerId);
  }

  @Get()
  async getAllOrders() {
    // Public endpoint to get all orders
    return this.ordersService.findAll();
  }

  @Get('my-orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER)
  getMyOrders(@CurrentUser() user: any) {
    return this.ordersService.findByBuyer(user.userId);
  }

  @Get('seller-orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  getSellerOrders(@CurrentUser() user: any) {
    return this.ordersService.findBySeller(user.userId);
  }

  @Get('placed-orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER)
  getPlacedOrders(@CurrentUser() user: any) {
    return this.ordersService.findPlacedOrders(user.userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER, UserRole.SELLER)
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.updateStatus(
      id,
      updateOrderStatusDto,
      user.userId,
    );
  }
}
