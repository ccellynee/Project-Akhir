
import {
  Injectable,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';

import {
  User,
  UserRole,
} from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
    });
  }

  async createStaff(
    name: string,
    email: string,
    password: string,
  ) {
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.findByEmail(
      normalizedEmail,
    );

    if (existingUser) {
      throw new ConflictException(
        'Email sudah terdaftar',
      );
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12,
    );

    const staff = this.userRepository.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: UserRole.STAFF,
    });

    const savedStaff = await this.userRepository.save(staff);

    return {
      message: 'Akun STAFF berhasil dibuat',
      user: {
        id: savedStaff.id,
        name: savedStaff.name,
        email: savedStaff.email,
        role: savedStaff.role,
        createdAt: savedStaff.createdAt,
      },
    };
  }
}
