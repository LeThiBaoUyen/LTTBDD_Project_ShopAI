import { Controller, Get, Post, Delete, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser() user: any) {
    return this.cartService.getCart(user.userId);
  }

  @Post('add')
  addToCart(@CurrentUser() user: any, @Body() body: { productId: string; quantity: number }) {
    return this.cartService.addToCart(user.userId, body.productId, body.quantity);
  }

  @Delete('remove/:productId')
  removeFromCart(@CurrentUser() user: any, @Param('productId') productId: string) {
    return this.cartService.removeFromCart(user.userId, productId);
  }

  @Patch('update')
  updateQuantity(@CurrentUser() user: any, @Body() body: { productId: string; quantity: number }) {
    return this.cartService.updateQuantity(user.userId, body.productId, body.quantity);
  }

  @Delete('clear')
  clearCart(@CurrentUser() user: any) {
    return this.cartService.clearCart(user.userId);
  }
}
