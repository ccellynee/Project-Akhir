
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, EntityManager } from 'typeorm';

import { Payment } from './entities/payment.entity.js';
import { Order, PaymentStatus, OrderStatus } from '../orders/entities/order.entity.js';

import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    private readonly dataSource: DataSource,
  ) {}

  // Memperbarui total pembayaran pada pesanan
  private async syncOrderPayment(
    manager: EntityManager,
    orderId: string,
  ) {
    const orderRepository = manager.getRepository(Order);
    const paymentRepository = manager.getRepository(Payment);

    const order = await orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Pesanan tidak ditemukan');
    }

    const payments = await paymentRepository.find({
      where: { orderId },
    });

    const paidAmount = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    order.paidAmount = paidAmount;

    if (paidAmount === 0) {
      order.paymentStatus = PaymentStatus.UNPAID;
    } else if (paidAmount < order.totalAmount) {
      order.paymentStatus = PaymentStatus.PARTIAL;
    } else {
      order.paymentStatus = PaymentStatus.PAID;
    }

    await orderRepository.save(order);

    return order;
  }

  // Membuat pembayaran
  async create(createPaymentDto: CreatePaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const paymentRepository = manager.getRepository(Payment);

      const order = await orderRepository.findOne({
        where: { id: createPaymentDto.orderId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }

      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException(
          'Pesanan yang dibatalkan tidak dapat menerima pembayaran',
        );
      }

      const remainingAmount =
        order.totalAmount - Number(order.paidAmount);

      if (createPaymentDto.amount > remainingAmount) {
        throw new BadRequestException(
          `Pembayaran melebihi sisa tagihan. Sisa tagihan: ${remainingAmount}`,
        );
      }

      const payment = paymentRepository.create({
        orderId: order.id,
        amount: createPaymentDto.amount,
        method: createPaymentDto.method,
        paidAt: new Date(createPaymentDto.paidAt),
        notes: createPaymentDto.notes ?? null,
      });

      await paymentRepository.save(payment);

      await this.syncOrderPayment(manager, order.id);

      return paymentRepository.findOne({
        where: { id: payment.id },
        relations: { order: true },
      });
    });
  }

  // Menampilkan semua pembayaran
  async findAll() {
    return this.paymentRepository.find({
      relations: { order: true },
      order: { createdAt: 'DESC' },
    });
  }

  // Menampilkan satu pembayaran
  async findOne(id: string) {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Pembayaran tidak ditemukan');
    }

    return payment;
  }

  // Memperbarui pembayaran
  async update(id: string, updatePaymentDto: UpdatePaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      const paymentRepository = manager.getRepository(Payment);
      const orderRepository = manager.getRepository(Order);

      const payment = await paymentRepository.findOne({
        where: { id },
      });

      if (!payment) {
        throw new NotFoundException('Pembayaran tidak ditemukan');
      }

      const order = await orderRepository.findOne({
        where: { id: payment.orderId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }

      const otherPayments = await paymentRepository.find({
        where: { orderId: payment.orderId },
      });

      const otherPaidAmount = otherPayments
        .filter((item) => item.id !== payment.id)
        .reduce(
          (total, item) => total + Number(item.amount),
          0,
        );

      const newAmount =
        updatePaymentDto.amount ?? Number(payment.amount);

      const remainingAmount =
        order.totalAmount - otherPaidAmount;

      if (newAmount > remainingAmount) {
        throw new BadRequestException(
          `Pembayaran melebihi sisa tagihan. Maksimal: ${remainingAmount}`,
        );
      }

      Object.assign(payment, {
        ...updatePaymentDto,
        paidAt: updatePaymentDto.paidAt
          ? new Date(updatePaymentDto.paidAt)
          : payment.paidAt,
      });

      await paymentRepository.save(payment);

      await this.syncOrderPayment(manager, payment.orderId);

      return paymentRepository.findOne({
        where: { id },
        relations: { order: true },
      });
    });
  }

  // Menghapus pembayaran
  async remove(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const paymentRepository = manager.getRepository(Payment);
      const orderRepository = manager.getRepository(Order);

      const payment = await paymentRepository.findOne({
        where: { id },
      });

      if (!payment) {
        throw new NotFoundException('Pembayaran tidak ditemukan');
      }

      const order = await orderRepository.findOne({
        where: { id: payment.orderId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('Pesanan tidak ditemukan');
      }

      await paymentRepository.remove(payment);

      await this.syncOrderPayment(manager, payment.orderId);

      return {
        message: 'Pembayaran berhasil dihapus',
      };
    });
  }
}
