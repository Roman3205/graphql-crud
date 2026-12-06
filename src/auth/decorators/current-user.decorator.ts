import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { GqlContext } from '../types/gql-context';
import { JwtUser } from '../types/jwt-user';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtUser => {
    const { user } =
      GqlExecutionContext.create(context).getContext<GqlContext>().req;
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }
    return user;
  },
);
