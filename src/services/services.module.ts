
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module.js';

import { Service } from './entities/service.entity.js';
import { ServicePrice } from './entities/service-price.entity.js';

import { ServicesController } from './services.controller.js';
import { ServicesService } from './services.service.js';
import { ServicePricesController } from './service-prices.controller.js';
import { ServicePricesService } from './service-prices.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service, ServicePrice]),
    AuthModule,
  ],
  controllers: [
    ServicesController,
    ServicePricesController,
  ],
  providers: [
    ServicesService,
    ServicePricesService,
  ],
  exports: [
    TypeOrmModule,
    ServicesService,
    ServicePricesService,
  ],
})
export class ServicesModule {}
