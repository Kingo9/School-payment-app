import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Order } from '../orders/schemas/order.schema';
import { OrderStatus } from '../order-status/schemas/order-status.schema';

@Controller('transactions')
export class TransactionsController {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(OrderStatus.name) private statusModel: Model<OrderStatus>,
  ) {}

  // GET /transactions?page=1&limit=10&sort=payment_time&order=desc&status=success
  @UseGuards(JwtAuthGuard)
  @Get()
  async all(@Query() q: any) {
    const page = parseInt(q.page, 10) || 1;
    const limit = Math.min(parseInt(q.limit, 10) || 10, 100);
    const skip = (page - 1) * limit;
    const sortField = q.sort || 'createdAt';
    const sortOrder = q.order === 'asc' ? 1 : -1;

    const match: any = {};
    if (q.status) match['order_status.status'] = q.status;
    if (q.school_id) match['school_id'] = q.school_id;

    // Aggregation pipeline to join orders & statuses
    const pipeline: any[] = [
      {
        $lookup: {
          from: 'orderstatuses',
          localField: '_id',
          foreignField: 'collect_id',
          as: 'order_status',
        },
      },
      { $unwind: { path: '$order_status', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          collect_id: '$_id',
          school_id: 1,
          gateway: '$gateway_name',
          order_amount: '$order_status.order_amount',
          transaction_amount: '$order_status.transaction_amount',
          status: '$order_status.status',
          custom_order_id: '$custom_order_id',
          payment_time: '$order_status.payment_time',
        },
      },
      { $match: match },
      { $sort: { [sortField]: sortOrder } },
      { $skip: skip },
      { $limit: limit },
    ];

    const results = await this.orderModel.aggregate(pipeline).exec();
    return { page, limit, results };
  }

  @UseGuards(JwtAuthGuard)
  @Get('school/:schoolId')
  async bySchool(@Param('schoolId') schoolId: string, @Query() q: any) {
    const page = parseInt(q.page, 10) || 1;
    const limit = Math.min(parseInt(q.limit, 10) || 10, 100);
    const skip = (page - 1) * limit;
    const match: any = { school_id: typeof schoolId === 'string' ? new (require('mongoose').Types.ObjectId)(schoolId) : schoolId };

    const pipeline = [
      { $match: match },
      {
        $lookup: {
          from: 'orderstatuses',
          localField: '_id',
          foreignField: 'collect_id',
          as: 'order_status',
        },
      },
      { $unwind: { path: '$order_status', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          collect_id: '$_id',
          school_id: 1,
          gateway: '$gateway_name',
          order_amount: '$order_status.order_amount',
          transaction_amount: '$order_status.transaction_amount',
          status: '$order_status.status',
          custom_order_id: '$custom_order_id',
          payment_time: '$order_status.payment_time',
        },
      },
      { $skip: skip },
      { $limit: limit },
    ];

    const results = await this.orderModel.aggregate(pipeline).exec();
    return { page, limit, results };
  }

  @UseGuards(JwtAuthGuard)
  @Get('status/:customOrderId')
  async status(@Param('customOrderId') customOrderId: string) {
    // try to find status by custom_order_id using order_status collection
    const res = await this.statusModel.findOne({ custom_order_id: customOrderId }).exec();
    if (res) return res;
    // fallback - find order by custom id and then status
    const order = await this.orderModel.findOne({ custom_order_id: customOrderId }).exec();
    if (!order) return { error: 'Not found' };
    const status = await this.statusModel.findOne({ collect_id: order._id }).exec();
    return status || { error: 'status not found' };
  }
}
