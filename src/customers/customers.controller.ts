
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

import { CustomersService } from './customers.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@ApiTags('Customers')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Menambahkan pelanggan baru (OWNER dan STAFF)' })
  @ApiResponse({ status: 201, description: 'Pelanggan berhasil ditambahkan' })
  @ApiResponse({ status: 400, description: 'Data pelanggan tidak valid' })
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan semua pelanggan (OWNER dan STAFF)' })
  @ApiResponse({ status: 200, description: 'Daftar pelanggan berhasil ditampilkan' })
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail pelanggan berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'UUID pelanggan' })
  @ApiResponse({ status: 200, description: 'Detail pelanggan ditemukan' })
  @ApiResponse({ status: 404, description: 'Pelanggan tidak ditemukan' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.customersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mengubah data pelanggan (OWNER dan STAFF)' })
  @ApiParam({ name: 'id', description: 'UUID pelanggan' })
  @ApiResponse({ status: 200, description: 'Data pelanggan berhasil diperbarui' })
  @ApiResponse({ status: 404, description: 'Pelanggan tidak ditemukan' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    return this.customersService.update(id, updateCustomerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus pelanggan (OWNER dan STAFF)' })
  @ApiParam({ name: 'id', description: 'UUID pelanggan' })
  @ApiResponse({ status: 200, description: 'Pelanggan berhasil dihapus' })
  @ApiResponse({ status: 404, description: 'Pelanggan tidak ditemukan' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.customersService.remove(id);
  }
}
