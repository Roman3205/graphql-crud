import {
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from 'generated/prisma/runtime/library';

const logger = new Logger('PrismaError');

export function handleServiceError(
  error: unknown,
  context: string,
  messages: { notFound?: string; conflict?: string } = {},
): never {
  if (error instanceof HttpException) {
    throw error;
  }

  if (error instanceof PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        throw new ConflictException(
          messages.conflict ?? 'Record with these unique fields already exists',
        );
      case 'P2025':
        throw new NotFoundException(messages.notFound ?? 'Record not found');
      case 'P2003':
        throw new ConflictException('Operation violates a relation constraint');
    }
  }

  if (error instanceof PrismaClientValidationError) {
    logger.warn(`${context}: ${error.message}`);
    throw new BadRequestException('Invalid data');
  }

  logger.error(
    `${context}: ${error instanceof Error ? error.message : String(error)}`,
    error instanceof Error ? error.stack : undefined,
  );
  throw new InternalServerErrorException('Something went wrong');
}
