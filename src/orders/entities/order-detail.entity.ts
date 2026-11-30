
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Order } from './order.entity.js';
import { ServicePrice } from '../../services/entities/service-price.entity.js';
import { LaundryItem } from '../../laundry-items/entities/laundry-item.entity.js';

export enum OrderDetailType {
  SERVICE = 'SERVICE',
  ITEM = 'ITEM',
}

@Entity('order_details')
export class OrderDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  orderId: string;

  @ManyToOne(() => Order, (order) => order.details, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'orderId' })
  order: Relation<Order>;

  @Column({
    type: 'varchar',
    length: 20,
  })
  type: OrderDetailType;

  @Column('uuid', { nullable: true })
  servicePriceId: string | null;

  @ManyToOne(() => ServicePrice, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'servicePriceId' })
  servicePrice: Relation<ServicePrice> | null;

  @Column('uuid', { nullable: true })
  laundryItemId: string | null;

  @ManyToOne(() => LaundryItem, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'laundryItemId' })
  laundryItem: Relation<LaundryItem> | null;

  @Column({ length: 150 })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ length: 10 })
  unit: string;

  @Column({ type: 'int' })
  unitPrice: number;

  @Column({ type: 'int' })
  subtotal: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
