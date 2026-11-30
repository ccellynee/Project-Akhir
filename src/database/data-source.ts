
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { User } from '../users/entities/user.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Service } from '../services/entities/service.entity.js';
import { ServicePrice } from '../services/entities/service-price.entity.js';
import { LaundryItem } from '../laundry-items/entities/laundry-item.entity.js';
import { Order } from '../orders/entities/order.entity.js';
import { OrderDetail } from '../orders/entities/order-detail.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { Expense } from '../expenses/entities/expense.entity.js';

config();

const currentDir = dirname(fileURLToPath(import.meta.url));

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [
    User,
    Customer,
    Service,
    ServicePrice,
    LaundryItem,
    Order,
    OrderDetail,
    Payment,
    Expense,
  ],
  migrations: [join(currentDir, 'migrations', '*{.js,.ts}')],
  synchronize: false,
  ssl: { rejectUnauthorized: false },
});

export default dataSource;
