import { Controller, Post, Body, Inject } from '@nestjs/common';
import { AiService } from './ai.service';
import { ProductsService } from '../products/products.service';

@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly productsService: ProductsService,
  ) {}

  @Post('chat')
  async chat(@Body() body: { query: string }) {
    try {
      const products = await this.productsService.findAll();
      const response = await this.aiService.chat(body.query, products);
      return {
        success: true,
        message: response,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Lỗi: ' + error.message,
      };
    }
  }

  @Post('analyze')
  async analyze(@Body() body: { productName: string }) {
    try {
      const products = await this.productsService.findAll();
      const response = await this.aiService.analyzeProduct(
        body.productName,
        products,
      );
      return {
        success: true,
        message: response,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Lỗi: ' + error.message,
      };
    }
  }

  @Post('recommend')
  async recommend(@Body() body: { budget?: number; category?: string }) {
    try {
      const products = await this.productsService.findAll();
      const response = await this.aiService.recommendProducts(
        body.budget,
        body.category,
        products,
      );
      return {
        success: true,
        message: response,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Lỗi: ' + error.message,
      };
    }
  }
}
