
import {
    Controller,
    Post,
    Body,
    UseGuards,
} from '@nestjs/common';

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { UsersService } from '../users/users.service.js';
import { CreateStaffDto } from '../users/dto/create-staff.dto.js';
import { UserRole } from '../users/entities/user.entity.js';

import { JwtAuthGuard } from './guards/jwt-auth.guards.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER)
@Controller('users')
export class StaffController {
    constructor(
        private readonly usersService: UsersService,
    ) { }

    @Post('staff')
    @ApiOperation({
        summary: 'Membuat akun STAFF (khusus OWNER)',
    })
    createStaff(@Body() createStaffDto: CreateStaffDto) {
        return this.usersService.createStaff(
            createStaffDto.name,
            createStaffDto.email,
            createStaffDto.password,
        );
    }
}
