import { Body, Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrderStatusService } from './order-status.service';

@Controller('order-status')
export class OrderStatusController {
  constructor(private readonly service: OrderStatusService) {}

  // for admin usage
  @UseGuards(JwtAuthGuard)
  @Get('collect/:collectId')
  async getByCollect(@Param('collectId') collectId: string) {
    return this.service.findByCollectId(collectId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('custom/:customId')
  async getByCustom(@Param('customId') customId: string) {
    return this.service.findByCustomOrderId(customId);
  }
}
