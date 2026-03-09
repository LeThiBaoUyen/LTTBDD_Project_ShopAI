import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Promotion } from './promotion.schema';

@Injectable()
export class PromotionService {
  constructor(@InjectModel(Promotion.name) private promoModel: Model<Promotion>) {}

  async createPromo(data: any): Promise<Promotion> {
    const promo = new this.promoModel(data);
    return promo.save();
  }

  async getAllPromos(): Promise<Promotion[]> {
    return this.promoModel.find().sort({ startDate: -1 }).exec();
  }

  async getPromoByCode(code: string): Promise<Promotion> {
    const promo = await this.promoModel.findOne({ code });
    if (!promo) throw new NotFoundException('Promotion not found');
    return promo;
  }

  async updatePromo(id: string, data: any): Promise<Promotion> {
    const promo = await this.promoModel.findByIdAndUpdate(id, data, { new: true });
    if (!promo) throw new NotFoundException('Promotion not found');
    return promo;
  }

  async deletePromo(id: string): Promise<void> {
    await this.promoModel.findByIdAndDelete(id);
  }
}
