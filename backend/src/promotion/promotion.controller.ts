import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { PromotionService } from './promotion.service';

@Controller('promotion')
export class PromotionController {
  constructor(private readonly promoService: PromotionService) {}

  @Post()
  createPromo(@Body() data: any) {
    return this.promoService.createPromo(data);
  }

  @Get()
  getAllPromos() {
    return this.promoService.getAllPromos();
  }

  @Get(':code')
  getPromoByCode(@Param('code') code: string) {
    return this.promoService.getPromoByCode(code);
  }

  @Patch(':id')
  updatePromo(@Param('id') id: string, @Body() data: any) {
    return this.promoService.updatePromo(id, data);
  }

  @Delete(':id')
  deletePromo(@Param('id') id: string) {
    return this.promoService.deletePromo(id);
  }
}
