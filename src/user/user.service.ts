import { Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'argon2';
import { Role } from 'src/common/enums/role.enum';
import { handleServiceError } from 'src/common/utils/handle-service-error.util';
import { DatabaseService } from 'src/database/database.service';
import { UpdateUserInput } from './dto/update-user.dto';

const USER_NOT_FOUND = 'User not found';

@Injectable()
export class UserService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    try {
      return await this.db.user.findMany({ include: { profile: true } });
    } catch (e) {
      handleServiceError(e, 'UserService.findAll');
    }
  }

  async findById(id: number) {
    try {
      const user = await this.db.user.findUnique({
        where: { id },
        include: { profile: true },
      });
      if (!user) {
        throw new NotFoundException(USER_NOT_FOUND);
      }

      return user;
    } catch (e) {
      handleServiceError(e, 'UserService.findById', {
        notFound: USER_NOT_FOUND,
      });
    }
  }

  async update(id: number, updateUserInput: UpdateUserInput) {
    const { name, email, password } = updateUserInput;

    try {
      const profileData = {
        ...(email !== undefined && { email }),
        ...(password !== undefined && { password: await hash(password) }),
      };
      const hasProfileData = Object.keys(profileData).length > 0;

      return await this.db.user.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(hasProfileData && { profile: { update: profileData } }),
        },
        include: { profile: true },
      });
    } catch (e) {
      handleServiceError(e, 'UserService.update', {
        notFound: USER_NOT_FOUND,
        conflict: 'User with this email already exists',
      });
    }
  }

  async updateRole(id: number, role: Role) {
    try {
      return await this.db.user.update({
        where: { id },
        data: { role },
        include: { profile: true },
      });
    } catch (e) {
      handleServiceError(e, 'UserService.updateRole', {
        notFound: USER_NOT_FOUND,
      });
    }
  }

  async delete(id: number) {
    try {
      await this.db.$transaction([
        this.db.profile.deleteMany({ where: { userId: id } }),
        this.db.user.delete({ where: { id } }),
      ]);
      return true;
    } catch (e) {
      handleServiceError(e, 'UserService.delete', {
        notFound: USER_NOT_FOUND,
      });
    }
  }
}
