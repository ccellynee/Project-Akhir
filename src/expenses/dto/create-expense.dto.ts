
import {
  IsEnum,
  IsString,
  IsNumber,
  IsDateString,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';

import { ExpenseCategory } from '../entities/expense.entity.js';

export class CreateExpenseDto {
  @IsEnum(ExpenseCategory)
  category: ExpenseCategory;

  @IsString()
  @MaxLength(150)
  description: string;

  @IsNumber()
  @Min(1)
  amount: number;

  @IsDateString()
  expenseDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
