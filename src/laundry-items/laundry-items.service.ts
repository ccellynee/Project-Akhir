
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LaundryItem } from './entities/laundry-item.entity.js';
import { CreateLaundryItemDto } from './dto/create-laundry-item.dto.js';
import { UpdateLaundryItemDto } from './dto/update-laundry-item.dto.js';

@Injectable()
export class LaundryItemsService {
  constructor(
    @InjectRepository(LaundryItem)
    private readonly laundryItemRepository: Repository<LaundryItem>,
  ) {}

  async create(createLaundryItemDto: CreateLaundryItemDto) {
    const existingItem = await this.laundryItemRepository.findOne({
      where: {
        name: createLaundryItemDto.name,
      },
    });

    if (existingItem) {
      throw new ConflictException('Barang laundry sudah tersedia');
    }

    const laundryItem = this.laundryItemRepository.create(
      createLaundryItemDto,
    );

    return this.laundryItemRepository.save(laundryItem);
  }

  async findAll() {
    return this.laundryItemRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const laundryItem = await this.laundryItemRepository.findOne({
      where: { id },
    });

    if (!laundryItem) {
      throw new NotFoundException('Barang laundry tidak ditemukan');
    }

    return laundryItem;
  }

  async update(
    id: string,
    updateLaundryItemDto: UpdateLaundryItemDto,
  ) {
    const laundryItem = await this.findOne(id);

    if (updateLaundryItemDto.name) {
      const existingItem = await this.laundryItemRepository.findOne({
        where: {
          name: updateLaundryItemDto.name,
        },
      });

      if (existingItem && existingItem.id !== id) {
        throw new ConflictException('Nama barang sudah digunakan');
      }
    }

    Object.assign(laundryItem, updateLaundryItemDto);

    return this.laundryItemRepository.save(laundryItem);
  }

  async remove(id: string) {
    const laundryItem = await this.findOne(id);

    laundryItem.isActive = false;

    await this.laundryItemRepository.save(laundryItem);

    return {
      message: 'Barang laundry berhasil dinonaktifkan',
    };
  }
}
