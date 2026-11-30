
import {
  Controller,
  Get,
  Query,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { ReportsService } from './reports.service.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

@ApiTags('Reports')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  private validateDates(startDate: string, endDate: string) {
    if (!startDate || !endDate) {
      throw new BadRequestException(
        'startDate dan endDate wajib diisi',
      );
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) ||
      Number.isNaN(Date.parse(`${endDate}T00:00:00Z`)) ||
      new Date(`${startDate}T00:00:00Z`).toISOString().slice(0, 10) !== startDate ||
      new Date(`${endDate}T00:00:00Z`).toISOString().slice(0, 10) !== endDate
    ) {
      throw new BadRequestException(
        'Format tanggal harus YYYY-MM-DD dan tanggal harus valid',
      );
    }

    if (startDate > endDate) {
      throw new BadRequestException(
        'startDate tidak boleh melebihi endDate',
      );
    }
  }

  @Get('summary')
  @ApiOperation({ summary: 'Menampilkan ringkasan laporan (OWNER)' })
  async getSummary(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    this.validateDates(startDate, endDate);

    return this.reportsService.getSummary(startDate, endDate);
  }

  @Get('top-services')
  @ApiOperation({ summary: 'Menampilkan layanan terlaris (OWNER)' })
  async getTopServices(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    this.validateDates(startDate, endDate);

    return this.reportsService.getTopServices(startDate, endDate);
  }
}
