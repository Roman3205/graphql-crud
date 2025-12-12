import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsString, Length } from 'class-validator';
import { Role } from 'src/enums/role.enum';

@InputType()
export class CreateUserInput {
  @IsString()
  @Length(2, 64)
  @Field()
  name: string;

  @IsEnum(Role)
  @Field(() => Role)
  role: Role;
}
