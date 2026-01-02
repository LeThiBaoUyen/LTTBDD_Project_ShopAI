import { OrderStatus } from '../../common/enums/order-status.enum';

export class Order {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: Date;
  updatedAt: Date;
}
