
import { config } from 'dotenv';
import * as bcrypt from 'bcrypt';

import dataSource from './data-source.js';
import {
  User,
  UserRole,
} from '../users/entities/user.entity.js';

config();

async function createOwner() {
  const name = process.env.OWNER_NAME;
  const email = process.env.OWNER_EMAIL?.toLowerCase().trim();
  const password = process.env.OWNER_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      'OWNER_NAME, OWNER_EMAIL, dan OWNER_PASSWORD wajib diisi di .env',
    );
  }

  if (password.length < 10) {
    throw new Error('Password OWNER minimal 10 karakter');
  }

  await dataSource.initialize();

  try {
    const userRepository = dataSource.getRepository(User);

    const totalUsers = await userRepository.count();

    if (totalUsers > 0) {
      throw new Error(
        'Tabel users tidak kosong. Setup OWNER awal tidak dapat dijalankan.',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const owner = userRepository.create({
      name,
      email,
      password: hashedPassword,
      role: UserRole.OWNER,
    });

    await userRepository.save(owner);

    console.log('Akun OWNER berhasil dibuat.');
    console.log(`Email: ${owner.email}`);
    console.log(`Role: ${owner.role}`);
  } finally {
    await dataSource.destroy();
  }
}

createOwner().catch((error: unknown) => {
  console.error('Gagal membuat akun OWNER:', error);
  process.exitCode = 1;
});
