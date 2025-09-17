import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orderModel: Model<Order>) {}

  async create(dto: CreateOrderDto) {
    const doc = await this.orderModel.create(dto);
    return doc;
  }

  async findById(id: string) {
    return this.orderModel.findById(id).exec();
  }

  async findByCustomOrderId(customId: string) {
    return this.orderModel.findOne({ custom_order_id: customId }).exec();
  }
}
