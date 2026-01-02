import { UserRole } from '../../common/enums/user-role.enum';

export class User {
  id: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Seller specific fields
  shopName?: string;
  shopDescription?: string;
  shopRating?: number;
  totalSales?: number;
}
