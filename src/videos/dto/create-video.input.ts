import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';
import { VideoStyle } from '../entities/video.entity';

@InputType()
export class CreateVideoInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  transformationId: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  title: string;

  @Field(() => VideoStyle, { nullable: true })
  @IsOptional()
  @IsEnum(VideoStyle)
  style?: VideoStyle;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  musicStyle?: string; // 'epic', 'chill', 'upbeat', 'dramatic'

  @Field(() => [String], { nullable: true })
  @IsOptional()
  hashtags?: string[];
}
