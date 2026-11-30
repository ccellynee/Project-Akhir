
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServicePriceDto {
  @ApiProperty({
    example: 'UUID-service',
    description: 'ID jenis layanan',
  })
  @IsUUID()
  serviceId: string;

  @ApiProperty({
    example: 'Reguler',
    description: 'Pilihan kecepatan pengerjaan',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  speedName: string;

  @ApiProperty({
    example: 6000,
    description: 'Harga layanan per kilogram dalam rupiah',
  })
  @IsInt()
  @Min(1)
  pricePerKg: number;

  @ApiPropertyOptional({
    example: 72,
    description: 'Estimasi waktu pengerjaan dalam jam',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedHours?: number;
}
