import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { ManagerService } from './manager.service';

@Controller('manager')
@UseGuards(JwtAuthGuard, RolesGuard) // Thêm guard xác thực JWT và role
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  // Thêm sản phẩm
  @Post('products')
  @Roles(UserRole.MANAGER)
  addProduct(@Body() productDto: any, @CurrentUser() user: any) {
    console.log('Manager addProduct user:', user);
    console.log('Manager addProduct payload:', productDto);
    return this.managerService.addProduct(productDto, user);
  }

  // Quản lý sản phẩm
  @Get('products')
  @Roles(UserRole.MANAGER)
  getAllProducts() {
    return this.managerService.getAllProducts();
  }

  @Put('products/:id')
  @Roles(UserRole.MANAGER)
  updateProduct(@Param('id') id: string, @Body() productDto: any) {
    return this.managerService.updateProduct(id, productDto);
  }

  @Delete('products/:id')
  @Roles(UserRole.MANAGER)
  deleteProduct(@Param('id') id: string) {
    return this.managerService.deleteProduct(id);
  }

  // Quản lý tài khoản user
  @Get('users')
  @Roles(UserRole.MANAGER)
  getAllUsers() {
    return this.managerService.getAllUsers();
  }

  @Put('users/:id')
  @Roles(UserRole.MANAGER)
  updateUser(@Param('id') id: string, @Body() userDto: any) {
    return this.managerService.updateUser(id, userDto);
  }

  @Delete('users/:id')
  @Roles(UserRole.MANAGER)
  deleteUser(@Param('id') id: string) {
    return this.managerService.deleteUser(id);
  }

  // Quản lý trạng thái đơn hàng
  @Get('orders')
  @Roles(UserRole.MANAGER)
  getAllOrders() {
    return this.managerService.getAllOrders();
  }

  @Get('orders/:id')
  @Roles(UserRole.MANAGER)
  getOrderDetail(@Param('id') id: string) {
    return this.managerService.getOrderDetail(id);
  }

  @Put('orders/:id/status')
  @Roles(UserRole.MANAGER)
  updateOrderStatus(@Param('id') id: string, @Body() statusDto: any) {
    return this.managerService.updateOrderStatus(id, statusDto);
  }
}
