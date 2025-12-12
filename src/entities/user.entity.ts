import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Profile } from 'generated/prisma';
import { UserProfile } from './profile.entity';
import { Role } from 'src/enums/role.enum';

@ObjectType()
export class User {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field(() => UserProfile, { nullable: true })
  profile?: Profile;

  @Field(() => Role)
  role: Role;

  @Field()
  createdAt: Date;
}

export class ProfileUser {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field(() => Role)
  role: Role;

  @Field()
  createdAt: Date;
}
