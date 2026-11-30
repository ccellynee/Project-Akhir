
import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateServiceDto {
  @ApiProperty({
    example: 'Cuci Kering Setrika',
    description: 'Nama jenis layanan laundry',
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;
}
