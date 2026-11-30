
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Customer } from '../../customers/entities/customer.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { OrderDetail } from './order-detail.entity.js';

export enum OrderStatus {
  RECEIVED = 'RECEIVED',
  WASHING = 'WASHING',
  DRYING = 'DRYING',
  IRONING = 'IRONING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 30 })
  orderNumber: string;

  @Column('uuid')
  customerId: string;

  @ManyToOne(() => Customer, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'customerId' })
  customer: Relation<Customer>;

  @Column({ length: 100 })
  customerName: string;

  @Column({ length: 20 })
  customerPhone: string;

  @OneToMany(() => OrderDetail, (detail) => detail.order, {
    cascade: true,
  })
  details: Relation<OrderDetail[]>;

  @Column({ type: 'int', default: 0 })
  totalAmount: number;

  @Column({ type: 'int', default: 0 })
  paidAmount: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: OrderStatus.RECEIVED,
  })
  status: OrderStatus;

  @Column({
    type: 'varchar',
    length: 20,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'timestamptz' })
  receivedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  estimatedCompletionAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;

  // Waktu pelanggan benar-benar mengambil laundry
  @Column({ type: 'timestamptz', nullable: true })
  pickedUpAt: Date | null;

  // ID staff yang mencatat pengambilan
  @Column('uuid', { nullable: true })
  pickedUpById: string | null;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'pickedUpById' })
  pickedUpBy: Relation<User> | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
