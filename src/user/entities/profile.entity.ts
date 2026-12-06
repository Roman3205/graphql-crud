import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Profile {
  @Field(() => Int)
  id!: number;

  @Field()
  email!: string;

  @Field(() => Int)
  userId!: number;
}
