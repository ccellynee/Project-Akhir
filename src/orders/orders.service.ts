
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  Repository,
  EntityManager,
} from 'typeorm';

import { Order, OrderStatus } from './entities/order.entity.js';

import {
  OrderDetail,
  OrderDetailType,
} from './entities/order-detail.entity.js';

import { Customer } from '../customers/entities/customer.entity.js';
import { User } from '../users/entities/user.entity.js';
import { ServicePrice } from '../services/entities/service-price.entity.js';
import { LaundryItem } from '../laundry-items/entities/laundry-item.entity.js';

import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,
  ) {}

  private generateOrderNumber(): string {
    const date = new Date();
    const datePart = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = Math.floor(100000 + Math.random() * 900000);

    return `LND-${datePart}-${randomPart}`;
  }

  private async buildDetails(
    manager: EntityManager,
    details: CreateOrderDto['details'],
  ): Promise<OrderDetail[]> {
    const detailRepository = manager.getRepository(OrderDetail);
    const servicePriceRepository = manager.getRepository(ServicePrice);
    const laundryItemRepository = manager.getRepository(LaundryItem);

    const result: OrderDetail[] = [];

    for (const detail of details) {
      if (!Number.isFinite(detail.quantity) || detail.quantity <= 0) {
        throw new BadRequestException(
          'Jumlah barang harus lebih dari 0',
        );
      }

      if (detail.type === OrderDetailType.SERVICE) {
        if (!detail.servicePriceId || detail.laundryItemId) {
          throw new BadRequestException(
            'Detail SERVICE harus memiliki servicePriceId saja',
          );
        }

        if (detail.unit.toUpperCase() !== 'KG') {
          throw new BadRequestException(
            'Satuan layanan kiloan harus menggunakan KG',
          );
        }

        const servicePrice = await servicePriceRepository.findOne({
          where: {
            id: detail.servicePriceId,
            isActive: true,
          },
          relations: {
            service: true,
          },
        });

        if (!servicePrice || !servicePrice.service.isActive) {
          throw new NotFoundException(
            'Harga layanan tidak ditemukan atau tidak aktif',
          );
        }

        const unitPrice = servicePrice.pricePerKg;
        const subtotal = Math.round(detail.quantity * unitPrice);

        result.push(
          detailRepository.create({
            type: OrderDetailType.SERVICE,
            servicePriceId: servicePrice.id,
            servicePrice,
            laundryItemId: null,
            laundryItem: null,
            description: `${servicePrice.service.name} - ${servicePrice.speedName}`,
            quantity: detail.quantity,
            unit: 'KG',
            unitPrice,
            subtotal,
          }),
        );
      } else if (detail.type === OrderDetailType.ITEM) {
        if (!detail.laundryItemId || detail.servicePriceId) {
          throw new BadRequestException(
            'Detail ITEM harus memiliki laundryItemId saja',
          );
        }

        const laundryItem = await laundryItemRepository.findOne({
          where: {
            id: detail.laundryItemId,
            isActive: true,
          },
        });

        if (!laundryItem) {
          throw new NotFoundException(
            'Barang laundry tidak ditemukan atau tidak aktif',
          );
        }

        const unitPrice = laundryItem.basePrice;
        const subtotal = Math.round(detail.quantity * unitPrice);

        result.push(
          detailRepository.create({
            type: OrderDetailType.ITEM,
            servicePriceId: null,
            servicePrice: null,
            laundryItemId: laundryItem.id,
            laundryItem,
            description: laundryItem.name,
            quantity: detail.quantity,
            unit: detail.unit,
            unitPrice,
            subtotal,
          }),
        );
      } else {
        throw new BadRequestException(
          'Tipe detail pesanan tidak valid',
        );
      }
    }

    return result;
  }

  async create(createOrderDto: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const customerRepository = manager.getRepository(Customer);
      const orderRepository = manager.getRepository(Order);

      const customer = await customerRepository.findOne({
        where: {
          id: createOrderDto.customerId,
        },
      });

      if (!customer) {
        throw new NotFoundException('Pelanggan tidak ditemukan');
      }

      if (!createOrderDto.details?.length) {
        throw new BadRequestException(
          'Pesanan harus memiliki minimal satu detail barang',
        );
      }

      const details = await this.buildDetails(
        manager,
        createOrderDto.details,
      );

      const totalAmount = details.reduce(
        (total, detail) => total + detail.subtotal,
        0,
      );

      const order = orderRepository.create({
        orderNumber: this.generateOrderNumber(),
        customerId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        receivedAt: new Date(createOrderDto.receivedAt),
        estimatedCompletionAt:
          createOrderDto.estimatedCompletionAt
            ? new Date(createOrderDto.estimatedCompletionAt)
            : null,
        notes: createOrderDto.notes ?? null,
        totalAmount,
        paidAmount: 0,
        details,
      });

      return orderRepository.save(order);
    });
  }

  async findAll() {
    return this.orderRepository.find({
      relations: {
        customer: true,
        details: {
          servicePrice: {
            service: true,
          },
          laundryItem: true,
        },
        pickedUpBy: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        customer: true,
        details: {
          servicePrice: {
            service: true,
          },
          laundryItem: true,
        },
        pickedUpBy: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const customerRepository = manager.getRepository(Customer);
      const detailRepository = manager.getRepository(OrderDetail);

      const order = await orderRepository.findOne({
        where: { id },
        relations: {
          details: true,
        },
      });

      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }

      if (order.pickedUpAt) {
        throw new BadRequestException(
          'Pesanan yang sudah diambil tidak dapat diubah',
        );
      }

      if (updateOrderDto.customerId) {
        const customer = await customerRepository.findOne({
          where: {
            id: updateOrderDto.customerId,
          },
        });

        if (!customer) {
          throw new NotFoundException('Pelanggan tidak ditemukan');
        }

        order.customerId = customer.id;
        order.customerName = customer.name;
        order.customerPhone = customer.phone;
      }

      if (updateOrderDto.receivedAt) {
        order.receivedAt = new Date(updateOrderDto.receivedAt);
      }

      if (updateOrderDto.estimatedCompletionAt) {
        order.estimatedCompletionAt = new Date(
          updateOrderDto.estimatedCompletionAt,
        );
      }

      if (updateOrderDto.notes !== undefined) {
        order.notes = updateOrderDto.notes ?? null;
      }

      if (updateOrderDto.details !== undefined) {
        if (!updateOrderDto.details.length) {
          throw new BadRequestException(
            'Pesanan harus memiliki minimal satu detail barang',
          );
        }

        await detailRepository.delete({
          orderId: id,
        });

        const details = await this.buildDetails(
          manager,
          updateOrderDto.details,
        );

        order.details = details;

        order.totalAmount = details.reduce(
          (total, detail) => total + detail.subtotal,
          0,
        );

        if (order.paidAmount > order.totalAmount) {
          throw new BadRequestException(
            'Total pesanan tidak boleh lebih kecil dari pembayaran yang sudah diterima',
          );
        }
      }

      return orderRepository.save(order);
    });
  }

  async remove(id: string) {
    const order = await this.findOne(id);

    if (order.pickedUpAt) {
      throw new BadRequestException(
        'Pesanan yang sudah diambil tidak dapat dihapus',
      );
    }

    await this.orderRepository.remove(order);

    return {
      message: 'Pesanan berhasil dihapus',
    };
  }

  // Mengubah status pengerjaan pesanan
  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    if (order.pickedUpAt || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException(
        'Status pesanan yang sudah diambil tidak dapat diubah',
      );
    }

    order.status = status;

    return this.orderRepository.save(order);
  }

  // Menandai pesanan sudah diambil
  async pickup(id: string, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const userRepository = manager.getRepository(User);

      const user = await userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException(
          'Akun staff yang login tidak ditemukan',
        );
      }

      const order = await orderRepository.findOne({
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }

      if (order.pickedUpAt || order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException(
          'Pesanan sudah pernah diambil',
        );
      }

      if (order.status !== OrderStatus.READY) {
        throw new BadRequestException(
          'Hanya pesanan dengan status READY yang dapat diambil',
        );
      }

      const pickupTime = new Date();

      order.status = OrderStatus.COMPLETED;
      order.completedAt = pickupTime;
      order.pickedUpAt = pickupTime;
      order.pickedUpById = user.id;

      await orderRepository.save(order);

      return {
        message: 'Laundry berhasil ditandai sudah diambil',
        data: await orderRepository.findOne({
          where: { id },
          relations: {
            customer: true,
            pickedUpBy: true,
          },
        }),
      };
    });
  }

  // Mengambil tanggal hari ini berdasarkan zona waktu Jakarta
  private getTodayJakarta(): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }

  // Mengubah tanggal kalender menjadi rentang waktu Jakarta
  private getJakartaDateRange(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException(
        'Format tanggal harus YYYY-MM-DD',
      );
    }

    const [year, month, day] = date.split('-').map(Number);
    const checkDate = new Date(Date.UTC(year, month - 1, day));

    if (
      checkDate.getUTCFullYear() !== year ||
      checkDate.getUTCMonth() !== month - 1 ||
      checkDate.getUTCDate() !== day
    ) {
      throw new BadRequestException(
        'Tanggal yang dimasukkan tidak valid',
      );
    }

    const start = new Date(`${date}T00:00:00+07:00`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    return { start, end };
  }

  // Daftar laundry yang sudah diambil hari ini
  async getTodayPickups() {
    const date = this.getTodayJakarta();
    const { start, end } = this.getJakartaDateRange(date);

    const data = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.pickedUpBy', 'pickedUpBy')
      .where('order.pickedUpAt >= :start', { start })
      .andWhere('order.pickedUpAt < :end', { end })
      .orderBy('order.pickedUpAt', 'DESC')
      .getMany();

    return {
      date,
      totalPickedUp: data.length,
      data,
    };
  }

  // Daftar laundry siap diambil tetapi belum diambil
  async getReadyForPickup() {
    const data = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .where('order.status = :status', {
        status: OrderStatus.READY,
      })
      .andWhere('order.pickedUpAt IS NULL')
      .orderBy('order.estimatedCompletionAt', 'ASC')
      .getMany();

    return {
      total: data.length,
      data,
    };
  }

  // Riwayat pengambilan berdasarkan tanggal Jakarta
  async getPickupHistory(date: string) {
    const { start, end } = this.getJakartaDateRange(date);

    const data = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.pickedUpBy', 'pickedUpBy')
      .where('order.pickedUpAt >= :start', { start })
      .andWhere('order.pickedUpAt < :end', { end })
      .orderBy('order.pickedUpAt', 'DESC')
      .getMany();

    return {
      date,
      totalPickedUp: data.length,
      data,
    };
  }
}
