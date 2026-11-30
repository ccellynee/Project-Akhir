
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Expense } from './entities/expense.entity.js';

import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { UpdateExpenseDto } from './dto/update-expense.dto.js';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  async create(
    createExpenseDto: CreateExpenseDto,
    userId: string,
  ) {
    const expense = this.expenseRepository.create({
      ...createExpenseDto,
      createdBy: userId,
    });

    return this.expenseRepository.save(expense);
  }

  async findAll() {
    return this.expenseRepository.find({
      order: {
        expenseDate: 'DESC',
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const expense = await this.expenseRepository.findOne({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(
        'Pengeluaran tidak ditemukan',
      );
    }

    return expense;
  }

  async update(
    id: string,
    updateExpenseDto: UpdateExpenseDto,
  ) {
    const expense = await this.findOne(id);

    Object.assign(expense, updateExpenseDto);

    return this.expenseRepository.save(expense);
  }

  async remove(id: string) {
    const expense = await this.findOne(id);

    await this.expenseRepository.remove(expense);

    return {
      message: 'Pengeluaran berhasil dihapus',
    };
  }
}
