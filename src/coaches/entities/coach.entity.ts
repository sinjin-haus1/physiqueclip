import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
@Schema({ timestamps: true })
export class Coach extends Document {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Field()
  @Prop({ required: true })
  name: string;

  @Field({ nullable: true })
  @Prop()
  gymName?: string;

  @Field({ nullable: true })
  @Prop()
  specialty?: string; // 'weight_loss' | 'muscle_gain' | 'bodybuilding' | 'figure_competition' | 'general_fitness'

  @Field({ nullable: true })
  @Prop()
  avatarUrl?: string;

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  transformationIds: string[];

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  videoIds: string[];

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const CoachSchema = SchemaFactory.createForClass(Coach);
