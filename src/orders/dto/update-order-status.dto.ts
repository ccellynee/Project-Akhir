
import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { OrderStatus } from '../entities/order.entity.js';

export class UpdateOrderStatusDto {
  @ApiProperty({
    description: 'Status pengerjaan pesanan laundry',
    enum: [
      OrderStatus.RECEIVED,
      OrderStatus.WASHING,
      OrderStatus.DRYING,
      OrderStatus.IRONING,
      OrderStatus.READY,
    ],
    example: OrderStatus.WASHING,
  })
  @IsIn([
    OrderStatus.RECEIVED,
    OrderStatus.WASHING,
    OrderStatus.DRYING,
    OrderStatus.IRONING,
    OrderStatus.READY,
  ])
  status!: OrderStatus;
}
