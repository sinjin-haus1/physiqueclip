import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';
import { IsNotEmpty, IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class RegisterInput {
  @Field()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @Field()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  gymName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  specialty?: string; // e.g., 'weight loss', 'muscle gain', 'bodybuilding', 'figure competition'
}

@InputType()
export class LoginInput {
  @Field()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @Field()
  @IsNotEmpty()
  password: string;
}
