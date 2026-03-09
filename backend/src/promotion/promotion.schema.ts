import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Promotion extends Document {
  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  discount: number;

  @Prop({ required: true })
  type: 'voucher' | 'flashsale';

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ type: [String], default: [] })
  productIds: string[];
}

export const PromotionSchema = SchemaFactory.createForClass(Promotion);
