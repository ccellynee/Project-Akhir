
import {
  IsString,
  IsNotEmpty,
  Length,
  IsInt,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateLaundryItemDto {
  @ApiProperty({
    example: 'Sepatu',
    description: 'Nama barang laundry satuan',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @ApiProperty({
    example: 20000,
    description: 'Harga laundry satuan dalam rupiah',
  })
  @IsInt()
  @Min(1)
  basePrice: number;
}
