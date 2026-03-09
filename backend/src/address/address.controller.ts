import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AddressService } from './address.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('address')
@UseGuards(JwtAuthGuard)
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  createAddress(@CurrentUser() user: any, @Body() data: any) {
    return this.addressService.createAddress({ ...data, userId: user.userId });
  }

  @Get()
  getAddresses(@CurrentUser() user: any) {
    return this.addressService.getAddresses(user.userId);
  }

  @Patch(':id')
  updateAddress(@Param('id') id: string, @Body() data: any) {
    return this.addressService.updateAddress(id, data);
  }

  @Delete(':id')
  deleteAddress(@Param('id') id: string) {
    return this.addressService.deleteAddress(id);
  }

  @Patch('default/:id')
  setDefault(@CurrentUser() user: any, @Param('id') id: string) {
    return this.addressService.setDefault(user.userId, id);
  }
}
