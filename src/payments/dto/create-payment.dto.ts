
import {
  IsUUID,
  IsNumber,
  Min,
  IsEnum,
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { PaymentMethod } from '../entities/payment.entity.js';

export class CreatePaymentDto {
  @IsUUID()
  orderId: string;

  @IsNumber()
  @Min(1)
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsDateString()
  paidAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
