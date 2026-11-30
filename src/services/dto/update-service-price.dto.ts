
import { PartialType } from '@nestjs/mapped-types';
import { CreateServicePriceDto } from './create-service-price.dto.js';

export class UpdateServicePriceDto extends PartialType(
  CreateServicePriceDto,
) {}
