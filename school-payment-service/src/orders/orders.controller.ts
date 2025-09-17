import { Body, Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @UseGuards(JwtAuthGuard)
@Post('create-payment')
async createPayment(@Body() dto: CreateOrderDto) {
  const order = await this.ordersService.create(dto);

  const payload = {
    school_id: process.env.SCHOOL_ID,
    amount: String(dto['order_amount']), // must be string
    callback_url: 'https://google.com',
  };

  const sign = jwt.sign(payload, process.env.PG_KEY || 'pg_secret_key');

  const url = 'https://dev-vanilla.edviron.com/erp/create-collect-request';
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${process.env.PAYMENT_API_KEY}`,
  };

  try {
    const resp = await axios.post(url, { ...payload, sign }, { headers });

    console.log('✅ Payment API Response:', resp.data);

    return {
      local_order: order,
      provider_response: resp.data,
    };
  } catch (error) {
    console.error('❌ Payment API error:', error?.response?.data || error.message);
    return {
      local_order: order,
      error: error?.response?.data || error.message,
    };
  }
}


  // ✅ New Check Payment Status API
  @UseGuards(JwtAuthGuard)
  @Get('check-status/:collectId')
  async checkStatus(@Param('collectId') collectId: string) {
    const payload = {
      school_id: process.env.SCHOOL_ID,
      collect_request_id: collectId,
    };

    const sign = jwt.sign(payload, process.env.PG_KEY || 'pg_secret_key');

    const url = `https://dev-vanilla.edviron.com/erp/collect-request/${collectId}?school_id=${process.env.SCHOOL_ID}&sign=${sign}`;

    try {
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${process.env.PAYMENT_API_KEY}` },
      });
      return resp.data;
    } catch (err) {
      return { error: err?.response?.data || err.message };
    }
  }
}
