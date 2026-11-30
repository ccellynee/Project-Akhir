
import {
  IsUUID,
  IsOptional,
  IsDateString,
  IsString,
  MaxLength,
  IsArray,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';

import { Type } from 'class-transformer';

import { CreateOrderDetailDto } from './create-order-detail.dto.js';

export class CreateOrderDto {
  @IsUUID()
  customerId: string;

  @IsDateString()
  receivedAt: string;

  @IsOptional()
  @IsDateString()
  estimatedCompletionAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderDetailDto)
  details: CreateOrderDetailDto[];
}
