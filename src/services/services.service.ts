
import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Service } from './entities/service.entity.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';

@Injectable()
export class ServicesService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepository: Repository<Service>,
    ) { }

    async create(createServiceDto: CreateServiceDto) {
        const existingService = await this.serviceRepository.findOne({
            where: { name: createServiceDto.name },
        });

        if (existingService) {
            throw new ConflictException('Jenis layanan sudah tersedia');
        }

        const service = this.serviceRepository.create(createServiceDto);

        return this.serviceRepository.save(service);
    }

    async findAll() {
        return this.serviceRepository.find({
            relations: {
                prices: true,
            },
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async findOne(id: string) {
        const service = await this.serviceRepository.findOne({
            where: { id },
            relations: {
                prices: true,
            },
        });

        if (!service) {
            throw new NotFoundException('Jenis layanan tidak ditemukan');
        }

        return service;
    }

    async update(id: string, updateServiceDto: UpdateServiceDto) {
        const service = await this.findOne(id);

        if (updateServiceDto.name) {
            const existingService = await this.serviceRepository.findOne({
                where: { name: updateServiceDto.name },
            });

            if (existingService && existingService.id !== id) {
                throw new ConflictException('Nama layanan sudah digunakan');
            }
        }

        Object.assign(service, updateServiceDto);

        return this.serviceRepository.save(service);
    }

    async remove(id: string) {
        const service = await this.findOne(id);

        service.isActive = false;

        await this.serviceRepository.save(service);

        return {
            message: 'Jenis layanan berhasil dinonaktifkan',
        };
    }
}
