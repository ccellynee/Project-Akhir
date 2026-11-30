
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({
    example: 'Celyn',
    description: 'Nama pelanggan',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @ApiProperty({
    example: '081234567890',
    description: 'Nomor telepon pelanggan',
  })
  @IsString()
  @Length(8, 20)
  @Matches(/^[0-9+\-\s()]+$/)
  phone: string;

  @ApiPropertyOptional({
    example: 'Malang',
    description: 'Alamat pelanggan',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;
}
