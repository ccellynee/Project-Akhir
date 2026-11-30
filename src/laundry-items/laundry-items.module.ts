
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module.js';

import { LaundryItem } from './entities/laundry-item.entity.js';
import { LaundryItemsController } from './laundry-items.controller.js';
import { LaundryItemsService } from './laundry-items.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([LaundryItem]),
    AuthModule,
  ],
  controllers: [LaundryItemsController],
  providers: [LaundryItemsService],
  exports: [LaundryItemsService],
})
export class LaundryItemsModule {}
