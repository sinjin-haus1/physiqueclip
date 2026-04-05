import { InputType, Field, Float } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';

@InputType()
export class CreateTransformationInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  clientName: string; // Alias/first name only for privacy

  @Field()
  @IsNotEmpty()
  @IsString()
  duration: string; // e.g., '12 weeks'

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  beforeImageUrl: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  afterImageUrl: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  transformationStory?: string; // e.g., "Dropped from 200lbs to 160lbs"

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  weightLost?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  bodyFatLost?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  program?: string; // e.g., 'Strength + Cardio', 'Keto + Running'
}
