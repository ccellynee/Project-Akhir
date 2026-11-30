
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn
} from 'typeorm';

import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

export enum ExpenseCategory {
    DETERGENT = 'DETERGENT',
    ELECTRICITY = 'ELECTRICITY',
    WATER = 'WATER',
    RENT = 'RENT',
    SALARY = 'SALARY',
    TRANSPORT = 'TRANSPORT',
    EQUIPMENT = 'EQUIPMENT',
    OTHER = 'OTHER',
}

@Entity('expenses')
export class Expense {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'enum',
        enum: ExpenseCategory,
        default: ExpenseCategory.OTHER,
    })
    category: ExpenseCategory;

    @Column({
        type: 'varchar',
        length: 150,
    })
    description: string;

    @Column({
        type: 'int',
    })
    amount: number;

    @Column({
        type: 'date',
    })
    expenseDate: string;

    @Column({
        type: 'text',
        nullable: true,
    })
    notes: string | null;

    @Column('uuid', { nullable: true })
    createdBy: string | null;

    @ManyToOne(() => User, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'createdBy' })
    user: Relation<User> | null;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;
}
