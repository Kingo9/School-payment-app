import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WebhookController } from './webhook.controller';
import { WebhookLog, WebhookLogSchema } from './schemas/webhook-log.schema';
import { OrderStatusModule } from '../order-status/order-status.module';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: WebhookLog.name, schema: WebhookLogSchema }]),
    OrderStatusModule,
    OrdersModule,
  ],
  controllers: [WebhookController],
})
export class WebhookModule {}
