import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Notification extends Document {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  message: string;

  @Prop({ default: false })
  read: boolean;

  @Prop({ type: String, enum: ['order', 'promotion', 'system'], default: 'system' })
  type: 'order' | 'promotion' | 'system';
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
