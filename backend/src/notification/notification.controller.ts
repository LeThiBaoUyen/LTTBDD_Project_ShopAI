import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notification')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notifService: NotificationService) {}

  @Post()
  createNotification(@CurrentUser() user: any, @Body() data: any) {
    return this.notifService.createNotification({ ...data, userId: user.userId });
  }

  @Get()
  getNotifications(@CurrentUser() user: any) {
    return this.notifService.getNotifications(user.userId);
  }

  @Patch('read/:id')
  markAsRead(@Param('id') id: string) {
    return this.notifService.markAsRead(id);
  }

  @Delete(':id')
  deleteNotification(@Param('id') id: string) {
    return this.notifService.deleteNotification(id);
  }
}
