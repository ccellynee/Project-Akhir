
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
  Req,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';

import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

interface AuthenticatedRequest {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@ApiTags('Orders')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Membuat pesanan laundry',
    description:
      'Membuat pesanan baru dengan data pelanggan dan minimal satu detail layanan atau barang laundry.',
  })
  @ApiResponse({
    status: 201,
    description: 'Pesanan berhasil dibuat.',
  })
  @ApiResponse({
    status: 400,
    description: 'Data pesanan tidak valid.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pelanggan, layanan, atau barang tidak ditemukan.',
  })
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Menampilkan semua pesanan',
    description:
      'Menampilkan seluruh pesanan beserta pelanggan, detail layanan, barang, dan staff yang mencatat pengambilan.',
  })
  @ApiResponse({
    status: 200,
    description: 'Daftar pesanan berhasil ditampilkan.',
  })
  findAll() {
    return this.ordersService.findAll();
  }

  // Mengubah status pengerjaan pesanan
  @Patch(':id/status')
  @ApiOperation({
    summary: 'Mengubah status pengerjaan laundry',
    description:
      'Mengubah status pesanan menjadi RECEIVED, WASHING, DRYING, IRONING, atau READY. Status COMPLETED hanya diberikan melalui proses pengambilan.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID pesanan',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdateOrderStatusDto,
    examples: {
      washing: {
        summary: 'Pesanan sedang dicuci',
        value: {
          status: 'WASHING',
        },
      },
      drying: {
        summary: 'Pesanan sedang dikeringkan',
        value: {
          status: 'DRYING',
        },
      },
      ironing: {
        summary: 'Pesanan sedang disetrika',
        value: {
          status: 'IRONING',
        },
      },
      ready: {
        summary: 'Pesanan siap diambil',
        value: {
          status: 'READY',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Status pesanan berhasil diperbarui.',
  })
  @ApiResponse({
    status: 400,
    description: 'Status tidak valid atau pesanan sudah diambil.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pesanan tidak ditemukan.',
  })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto.status);
  }

  // Menandai pesanan sudah diambil
  @Patch(':id/pickup')
  @ApiOperation({
    summary: 'Menandai laundry sudah diambil',
    description:
      'Mencatat waktu pengambilan dan akun staff yang melakukan pencatatan. Hanya pesanan berstatus READY yang dapat diambil. Status otomatis berubah menjadi COMPLETED.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID pesanan',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Laundry berhasil ditandai sudah diambil.',
  })
  @ApiResponse({
    status: 400,
    description: 'Pesanan belum READY atau sudah pernah diambil.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pesanan atau akun staff tidak ditemukan.',
  })
  pickup(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.ordersService.pickup(
      id,
      request.user.userId,
    );
  }

  // Daftar pesanan yang diambil hari ini
  @Get('pickups/today')
  @ApiOperation({
    summary: 'Melihat laundry yang diambil hari ini',
    description:
      'Menampilkan pesanan yang sudah diambil berdasarkan tanggal saat ini di zona waktu Asia/Jakarta.',
  })
  @ApiResponse({
    status: 200,
    description: 'Daftar pengambilan hari ini berhasil ditampilkan.',
  })
  getTodayPickups() {
    return this.ordersService.getTodayPickups();
  }

  // Daftar pesanan siap diambil
  @Get('ready-for-pickup')
  @ApiOperation({
    summary: 'Melihat laundry siap diambil',
    description:
      'Menampilkan pesanan berstatus READY yang belum dicatat sebagai sudah diambil.',
  })
  @ApiResponse({
    status: 200,
    description: 'Daftar laundry siap diambil berhasil ditampilkan.',
  })
  getReadyForPickup() {
    return this.ordersService.getReadyForPickup();
  }

  // Riwayat pengambilan berdasarkan tanggal
  @Get('pickups/history')
  @ApiOperation({
    summary: 'Melihat riwayat pengambilan laundry',
    description:
      'Menampilkan pesanan yang diambil pada tanggal tertentu berdasarkan zona waktu Asia/Jakarta.',
  })
  @ApiQuery({
    name: 'date',
    required: true,
    type: String,
    example: '2026-11-30',
    description: 'Tanggal pengambilan dengan format YYYY-MM-DD.',
  })
  @ApiResponse({
    status: 200,
    description: 'Riwayat pengambilan berhasil ditampilkan.',
  })
  @ApiResponse({
    status: 400,
    description: 'Format tanggal salah atau tanggal tidak valid.',
  })
  getPickupHistory(
    @Query('date') date: string,
  ) {
    return this.ordersService.getPickupHistory(date);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Menampilkan detail pesanan',
    description:
      'Menampilkan satu pesanan berdasarkan UUID, termasuk pelanggan dan detail layanan atau barang.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID pesanan',
  })
  @ApiResponse({
    status: 200,
    description: 'Detail pesanan berhasil ditampilkan.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pesanan tidak ditemukan.',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Mengubah data pesanan',
    description:
      'Mengubah pelanggan, tanggal, catatan, atau detail pesanan yang belum diambil.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID pesanan',
  })
  @ApiResponse({
    status: 200,
    description: 'Pesanan berhasil diperbarui.',
  })
  @ApiResponse({
    status: 400,
    description: 'Data tidak valid atau pesanan sudah diambil.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pesanan atau pelanggan tidak ditemukan.',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Menghapus pesanan',
    description:
      'Menghapus pesanan yang belum dicatat sebagai sudah diambil.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID pesanan',
  })
  @ApiResponse({
    status: 200,
    description: 'Pesanan berhasil dihapus.',
  })
  @ApiResponse({
    status: 400,
    description: 'Pesanan yang sudah diambil tidak dapat dihapus.',
  })
  @ApiResponse({
    status: 404,
    description: 'Pesanan tidak ditemukan.',
  })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.remove(id);
  }
}
