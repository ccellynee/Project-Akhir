
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { LaundryItemsService } from './laundry-items.service.js';
import { CreateLaundryItemDto } from './dto/create-laundry-item.dto.js';
import { UpdateLaundryItemDto } from './dto/update-laundry-item.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@ApiTags('Laundry Items')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('laundry-items')
export class LaundryItemsController {
  constructor(
    private readonly laundryItemsService: LaundryItemsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Menambahkan barang laundry satuan (OWNER dan STAFF)' })
  @ApiResponse({ status: 201, description: 'Barang berhasil ditambahkan' })
  @ApiResponse({ status: 409, description: 'Nama barang sudah tersedia' })
  create(@Body() createLaundryItemDto: CreateLaundryItemDto) {
    return this.laundryItemsService.create(createLaundryItemDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan semua barang laundry (OWNER dan STAFF)' })
  findAll() {
    return this.laundryItemsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail barang berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'UUID barang laundry' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.laundryItemsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mengubah data barang laundry (OWNER dan STAFF)' })
  @ApiParam({ name: 'id', description: 'UUID barang laundry' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLaundryItemDto: UpdateLaundryItemDto,
  ) {
    return this.laundryItemsService.update(id, updateLaundryItemDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menonaktifkan barang laundry (OWNER dan STAFF)' })
  @ApiParam({ name: 'id', description: 'UUID barang laundry' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.laundryItemsService.remove(id);
  }
}
