
import {
  IsEnum,
  IsUUID,
  IsOptional,
  IsNumber,
  Min,
  IsString,
  MaxLength,
} from 'class-validator';

import { OrderDetailType } from '../entities/order-detail.entity.js';

export class CreateOrderDetailDto {
  @IsEnum(OrderDetailType)
  type: OrderDetailType;

  @IsOptional()
  @IsUUID()
  servicePriceId?: string;

  @IsOptional()
  @IsUUID()
  laundryItemId?: string;

  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsString()
  @MaxLength(10)
  unit: string;
}
