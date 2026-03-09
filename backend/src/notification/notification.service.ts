import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification } from './notification.schema';

@Injectable()
export class NotificationService {
  constructor(@InjectModel(Notification.name) private notifModel: Model<Notification>) {}

  async createNotification(data: any): Promise<Notification> {
    const notif = new this.notifModel(data);
    return notif.save();
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return this.notifModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async markAsRead(id: string): Promise<Notification> {
    const notif = await this.notifModel.findByIdAndUpdate(id, { read: true }, { new: true });
    if (!notif) throw new NotFoundException('Notification not found');
    return notif;
  }

  async deleteNotification(id: string): Promise<void> {
    await this.notifModel.findByIdAndDelete(id);
  }
}
