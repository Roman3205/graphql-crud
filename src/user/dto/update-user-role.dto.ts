import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsPositive } from 'class-validator';
import { Role } from 'src/common/enums/role.enum';

@InputType()
export class UpdateUserRoleInput {
  @IsInt()
  @IsPositive()
  @Field(() => Int)
  userId!: number;

  @IsEnum(Role)
  @Field(() => Role)
  role!: Role;
}
