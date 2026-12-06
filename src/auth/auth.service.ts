import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import { User } from 'generated/prisma';
import { handleServiceError } from 'src/common/utils/handle-service-error.util';
import { DatabaseService } from 'src/database/database.service';
import { CreateUserInput } from 'src/user/dto/create-user.dto';
import { SignInInput } from './dto/sign-in.dto';
import { AuthPayload } from './entities/auth-payload.entity';
import { AuthJwtPayload } from './types/auth-jwt-payload';
import { JwtUser } from './types/jwt-user';

const INVALID_CREDENTIALS = 'Invalid credentials';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(createUserInput: CreateUserInput) {
    try {
      const hashedPassword = await hash(createUserInput.password);

      return await this.db.user.create({
        data: {
          name: createUserInput.name,
          profile: {
            create: {
              email: createUserInput.email,
              password: hashedPassword,
            },
          },
        },
        include: { profile: true },
      });
    } catch (e) {
      handleServiceError(e, 'AuthService.registerUser', {
        conflict: 'User with this email already exists',
      });
    }
  }

  async validateCredentials({ email, password }: SignInInput): Promise<User> {
    try {
      const profile = await this.db.profile.findUnique({
        where: { email },
        include: { user: true },
      });
      if (!profile) {
        throw new UnauthorizedException(INVALID_CREDENTIALS);
      }

      const passwordMatched = await verify(profile.password, password);
      if (!passwordMatched) {
        throw new UnauthorizedException(INVALID_CREDENTIALS);
      }

      return profile.user;
    } catch (e) {
      handleServiceError(e, 'AuthService.validateCredentials');
    }
  }

  async generateAccessToken(userId: number): Promise<string> {
    try {
      const payload: AuthJwtPayload = { sub: { userId } };
      return await this.jwtService.signAsync(payload);
    } catch (e) {
      handleServiceError(e, 'AuthService.generateAccessToken');
    }
  }

  async loginUser(user: User): Promise<AuthPayload> {
    try {
      const accessToken = await this.generateAccessToken(user.id);

      return {
        userId: user.id,
        role: user.role,
        accessToken,
      };
    } catch (e) {
      handleServiceError(e, 'AuthService.loginUser');
    }
  }

  async validateJwtUser(userId: number): Promise<JwtUser> {
    try {
      const user = await this.db.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true },
      });
      if (!user) {
        throw new UnauthorizedException('User no longer exists');
      }

      return { userId: user.id, role: user.role };
    } catch (e) {
      handleServiceError(e, 'AuthService.validateJwtUser');
    }
  }
}
