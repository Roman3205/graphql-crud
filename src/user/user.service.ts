import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { User } from 'generated/prisma';
import { CreateUserInput } from './dto/create-user.dto';
import { UpdateUserInput } from './dto/update-user.dto';
import { PrismaClientKnownRequestError } from 'generated/prisma/runtime/library';

@Injectable()
export class UserService {
  constructor(private readonly db: DatabaseService) {}

  findAll(): Promise<User[]> {
    return this.db.user.findMany({ include: { profile: true } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.db.user.findUnique({
      where: { id },
      include: { profile: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async create(createUserInput: CreateUserInput) {
    const user = await this.db.user.create({
      data: createUserInput,
      include: { profile: true },
    });
    return user;
  }

  async update(id: number, updateUserInput: UpdateUserInput) {
    try {
      const user = await this.db.user.update({
        where: { id },
        data: updateUserInput,
      });

      return user;
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code === 'P2025') {
        throw new NotFoundException('User not found');
      } else {
        throw e;
      }
    }
  }

  async delete(id: number) {
    try {
      const result = await this.db.user.delete({ where: { id } });
      return result ? true : false;
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code === 'P2025') {
        throw new NotFoundException('User not found');
      } else {
        throw e;
      }
    }
  }
}
