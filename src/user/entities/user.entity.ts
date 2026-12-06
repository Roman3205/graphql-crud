import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Role } from 'src/common/enums/role.enum';
import { Profile } from './profile.entity';

@ObjectType()
export class User {
  @Field(() => Int)
  id!: number;

  @Field()
  name!: string;

  @Field(() => Role)
  role!: Role;

  @Field()
  createdAt!: Date;

  @Field(() => Profile, { nullable: true })
  profile?: Profile | null;
}
