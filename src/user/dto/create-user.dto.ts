import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';

@InputType()
export class CreateUserInput {
  @IsString()
  @Length(2, 64)
  @Field()
  name!: string;

  @IsString()
  @IsEmail()
  @Field()
  email!: string;

  @IsString()
  @MinLength(3)
  @Field()
  password!: string;
}
