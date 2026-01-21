import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { OrderStatus } from '../../common/enums/order-status.enum';

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  buyerId: Types.ObjectId;

  @Prop({ required: true })
  buyerName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({
    type: [
      {
        productId: Types.ObjectId,
        productName: String,
        quantity: Number,
        price: Number,
      },
    ],
    required: true,
  })
  items: Array<{
    productId: Types.ObjectId;
    productName: string;
    quantity: number;
    price: number;
  }>;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ required: true })
  deliveryAddress: string;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Prop({ type: String, enum: ['cash', 'card'], default: 'cash' })
  paymentMethod: 'cash' | 'card';

  @Prop({ default: false })
  paid: boolean;

  @Prop()
  notes?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
