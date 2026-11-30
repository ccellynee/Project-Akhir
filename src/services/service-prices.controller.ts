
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

import { ServicePricesService } from './service-prices.service.js';
import { CreateServicePriceDto } from './dto/create-service-price.dto.js';
import { UpdateServicePriceDto } from './dto/update-service-price.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

@ApiTags('Service Prices')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('service-prices')
export class ServicePricesController {
    constructor(
        private readonly servicePricesService: ServicePricesService,
    ) {}

    @Post()
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Menambahkan harga layanan (OWNER)' })
    @ApiResponse({ status: 201, description: 'Harga layanan berhasil ditambahkan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    @ApiResponse({ status: 404, description: 'Jenis layanan tidak ditemukan' })
    create(@Body() createServicePriceDto: CreateServicePriceDto) {
        return this.servicePricesService.create(createServicePriceDto);
    }

    @Get()
    @ApiOperation({ summary: 'Menampilkan semua harga layanan (OWNER dan STAFF)' })
    findAll() {
        return this.servicePricesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Menampilkan detail harga layanan (OWNER dan STAFF)' })
    @ApiParam({ name: 'id', description: 'UUID harga layanan' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.servicePricesService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Mengubah harga layanan (OWNER)' })
    @ApiParam({ name: 'id', description: 'UUID harga layanan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateServicePriceDto: UpdateServicePriceDto,
    ) {
        return this.servicePricesService.update(id, updateServicePriceDto);
    }

    @Delete(':id')
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Menonaktifkan harga layanan (OWNER)' })
    @ApiParam({ name: 'id', description: 'UUID harga layanan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.servicePricesService.remove(id);
    }
}
