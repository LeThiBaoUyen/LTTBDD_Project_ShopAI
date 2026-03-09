import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Address } from './address.schema';

@Injectable()
export class AddressService {
  constructor(@InjectModel(Address.name) private addressModel: Model<Address>) {}

  async createAddress(data: any): Promise<Address> {
    const address = new this.addressModel(data);
    return address.save();
  }

  async getAddresses(userId: string): Promise<Address[]> {
    return this.addressModel.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).exec();
  }

  async updateAddress(id: string, data: any): Promise<Address> {
    const address = await this.addressModel.findByIdAndUpdate(id, data, { new: true });
    if (!address) throw new NotFoundException('Address not found');
    return address;
  }

  async deleteAddress(id: string): Promise<void> {
    await this.addressModel.findByIdAndDelete(id);
  }

  async setDefault(userId: string, id: string): Promise<void> {
    await this.addressModel.updateMany({ userId }, { isDefault: false });
    await this.addressModel.findByIdAndUpdate(id, { isDefault: true });
  }
}
