
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Order,
  OrderStatus,
  PaymentStatus,
} from '../orders/entities/order.entity.js';

import { Payment } from '../payments/entities/payment.entity.js';
import { Expense } from '../expenses/entities/expense.entity.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  async getSummary(startDate: string, endDate: string) {
    const orders = await this.orderRepository.find();
    const payments = await this.paymentRepository.find();
    const expenses = await this.expenseRepository.find();

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    const filteredOrders = orders.filter((order) => {
      const date = new Date(order.receivedAt);
      return date >= start && date <= end;
    });

    const filteredPayments = payments.filter((payment) => {
      const date = new Date(payment.paidAt);
      return date >= start && date <= end;
    });

    const filteredExpenses = expenses.filter((expense) => {
      return (
        expense.expenseDate >= startDate &&
        expense.expenseDate <= endDate
      );
    });

    const revenue = filteredPayments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    const totalExpenses = filteredExpenses.reduce(
      (total, expense) => total + Number(expense.amount),
      0,
    );

    const receivables = filteredOrders.reduce((total, order) => {
      if (order.status === OrderStatus.CANCELLED) return total;

      return total + Math.max(
        Number(order.totalAmount) - Number(order.paidAmount),
        0,
      );
    }, 0);

    const completedOrders = filteredOrders.filter(
      (order) => order.status === OrderStatus.COMPLETED,
    ).length;

    return {
      period: {
        startDate,
        endDate,
      },
      totalOrders: filteredOrders.length,
      completedOrders,
      revenue,
      totalExpenses,
      estimatedProfit: revenue - totalExpenses,
      receivables,
    };
  }

  async getTopServices(startDate: string, endDate: string) {
    const orders = await this.orderRepository.find({
      relations: {
        details: true,
      },
    });

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    const serviceCounts = new Map<string, number>();

    for (const order of orders) {
      const orderDate = new Date(order.receivedAt);

      if (orderDate < start || orderDate > end) continue;
      if (order.status === OrderStatus.CANCELLED) continue;

      for (const detail of order.details) {
        if (detail.type !== 'SERVICE') continue;

        const name = detail.description;
        serviceCounts.set(
          name,
          (serviceCounts.get(name) ?? 0) + Number(detail.quantity),
        );
      }
    }

    return Array.from(serviceCounts.entries())
      .map(([service, totalQuantity]) => ({
        service,
        totalQuantity,
      }))
      .sort((a, b) => b.totalQuantity - a.totalQuantity);
  }
}
