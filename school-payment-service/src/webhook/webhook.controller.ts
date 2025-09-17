import { Body, Controller, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WebhookLog } from './schemas/webhook-log.schema';
import { OrderStatusService } from '../order-status/order-status.service';
import { OrdersService } from '../orders/orders.service';

@Controller('webhook')
export class WebhookController {
  constructor(
    @InjectModel(WebhookLog.name) private webhookLogModel: Model<WebhookLog>,
    private readonly orderStatusService: OrderStatusService,
    private readonly ordersService: OrdersService,
  ) {}

  @Post()
  async handleWebhook(@Body() payload: any) {
    // store raw payload
    await this.webhookLogModel.create({ payload, receivedAt: new Date() });

    // parse payload according to provided format
    const statusCode = payload.status;
    const info = payload.order_info || payload;
    const collectId = info.order_id; // may contain collect_id/transaction_id

    // If payload.order_info.order_id contains custom format, try to extract collectId
    let collect_id = collectId;
    if (typeof collect_id === 'string' && collect_id.includes('/')) {
      collect_id = collect_id.split('/')[0];
    }

    // find order by collect_id (if numeric/string), else try custom_order_id
    let order = null;
    try {
      order = await this.ordersService.findById(collect_id);
    } catch (e) {
      // ignore
    }
    if (!order && info.custom_order_id) {
      order = await this.ordersService.findByCustomOrderId(info.custom_order_id);
    }

    const updateDto: any = {
      collect_id: order ? order._id : collect_id,
      order_amount: info.order_amount,
      transaction_amount: info.transaction_amount,
      payment_mode: info.payment_mode,
      payment_details: info.payemnt_details || info.payment_details,
      bank_reference: info.bank_reference,
      payment_message: info.Payment_message || info.payment_message,
      status: info.status,
      error_message: info.error_message,
      payment_time: info.payment_time,
      custom_order_id: info.custom_order_id,
    };

    // upsert order status
    const res = await this.orderStatusService.createOrUpdate(updateDto);
    return { ok: true, stored: res };
  }
}
