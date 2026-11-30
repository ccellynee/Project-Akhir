
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module.js';

import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

import { Order } from './entities/order.entity.js';
import { OrderDetail } from './entities/order-detail.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderDetail,
    ]),
    AuthModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
