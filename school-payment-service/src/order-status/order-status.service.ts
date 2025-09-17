import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrderStatus } from './schemas/order-status.schema';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class OrderStatusService {
  constructor(@InjectModel(OrderStatus.name) private model: Model<OrderStatus>) {}

  async createOrUpdate(dto: UpdateStatusDto) {
    // upsert based on collect_id
    const filter = { collect_id: dto.collect_id };
    const update = { ...dto, payment_time: dto.payment_time ? new Date(dto.payment_time) : undefined };
    const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
    return this.model.findOneAndUpdate(filter, update, opts).exec();
  }

  async findByCollectId(collect_id: string) {
    return this.model.findOne({ collect_id }).exec();
  }

  async findByCustomOrderId(custom_order_id: string) {
    return this.model.findOne({ custom_order_id }).exec();
  }
}
