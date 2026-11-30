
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

import { ServicesService } from './services.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

@ApiTags('Services')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('services')
export class ServicesController {
    constructor(
        private readonly servicesService: ServicesService,
    ) {}

    @Post()
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Menambahkan jenis layanan laundry (OWNER)' })
    @ApiResponse({ status: 201, description: 'Layanan berhasil ditambahkan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    @ApiResponse({ status: 409, description: 'Nama layanan sudah tersedia' })
    create(@Body() createServiceDto: CreateServiceDto) {
        return this.servicesService.create(createServiceDto);
    }

    @Get()
    @ApiOperation({ summary: 'Menampilkan semua jenis layanan dan harganya (OWNER dan STAFF)' })
    findAll() {
        return this.servicesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Menampilkan detail jenis layanan (OWNER dan STAFF)' })
    @ApiParam({ name: 'id', description: 'UUID jenis layanan' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.servicesService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Mengubah jenis layanan (OWNER)' })
    @ApiParam({ name: 'id', description: 'UUID jenis layanan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateServiceDto: UpdateServiceDto,
    ) {
        return this.servicesService.update(id, updateServiceDto);
    }

    @Delete(':id')
    @Roles(UserRole.OWNER)
    @ApiOperation({ summary: 'Menonaktifkan jenis layanan (OWNER)' })
    @ApiParam({ name: 'id', description: 'UUID jenis layanan' })
    @ApiResponse({ status: 403, description: 'Akses hanya untuk OWNER' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.servicesService.remove(id);
    }
}
