
import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Service } from './entities/service.entity.js';
import { ServicePrice } from './entities/service-price.entity.js';
import { CreateServicePriceDto } from './dto/create-service-price.dto.js';
import { UpdateServicePriceDto } from './dto/update-service-price.dto.js';

@Injectable()
export class ServicePricesService {
    constructor(
        @InjectRepository(ServicePrice)
        private readonly servicePriceRepository: Repository<ServicePrice>,

        @InjectRepository(Service)
        private readonly serviceRepository: Repository<Service>,
    ) { }

    async create(createServicePriceDto: CreateServicePriceDto) {
        const service = await this.serviceRepository.findOne({
            where: {
                id: createServicePriceDto.serviceId,
                isActive: true,
            },
        });

        if (!service) {
            throw new NotFoundException('Jenis layanan tidak ditemukan atau tidak aktif');
        }

        const servicePrice = this.servicePriceRepository.create(
            createServicePriceDto,
        );

        return this.servicePriceRepository.save(servicePrice);
    }

    async findAll() {
        return this.servicePriceRepository.find({
            relations: {
                service: true,
            },
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async findOne(id: string) {
        const servicePrice = await this.servicePriceRepository.findOne({
            where: { id },
            relations: {
                service: true,
            },
        });

        if (!servicePrice) {
            throw new NotFoundException('Harga layanan tidak ditemukan');
        }

        return servicePrice;
    }

    async update(
        id: string,
        updateServicePriceDto: UpdateServicePriceDto,
    ) {
        const servicePrice = await this.findOne(id);

        if (updateServicePriceDto.serviceId) {
            const service = await this.serviceRepository.findOne({
                where: {
                    id: updateServicePriceDto.serviceId,
                    isActive: true,
                },
            });

            if (!service) {
                throw new NotFoundException('Jenis layanan tidak ditemukan atau tidak aktif');
            }
        }

        Object.assign(servicePrice, updateServicePriceDto);

        return this.servicePriceRepository.save(servicePrice);
    }

    async remove(id: string) {
        const servicePrice = await this.findOne(id);

        servicePrice.isActive = false;

        await this.servicePriceRepository.save(servicePrice);

        return {
            message: 'Harga layanan berhasil dinonaktifkan',
        };
    }
}
