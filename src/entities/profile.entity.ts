import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { User } from 'generated/prisma';
import { ProfileUser } from './user.entity';

@ObjectType()
export class Profile {
  @Field(() => Int)
  id: number;

  @Field()
  email: string;

  @Field(() => ProfileUser)
  user: User;

  @Field(() => Int)
  userId: number;
}

@ObjectType()
export class UserProfile {
  @Field(() => Int)
  id: number;

  @Field()
  email: string;

  @Field(() => Int)
  userId: number;
}
