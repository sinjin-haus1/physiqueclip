import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID, Float } from '@nestjs/graphql';

export type TransformationDocument = Transformation & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Transformation {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Coach', required: true })
  coachId: Types.ObjectId;

  @Field()
  @Prop({ required: true })
  clientName: string; // First name or alias only — no full names for privacy

  @Field()
  @Prop({ required: true })
  duration: string; // e.g., '12 weeks', '6 months', '16 weeks'

  @Field({ nullable: true })
  @Prop()
  startDate?: Date;

  @Field({ nullable: true })
  @Prop()
  endDate?: Date;

  @Field()
  @Prop({ required: true })
  beforeImageUrl: string; // URL/path to before photo

  @Field()
  @Prop({ required: true })
  afterImageUrl: string; // URL/path to after photo

  @Field({ nullable: true })
  @Prop()
  beforeImagePublicId?: string; // Cloudinary public ID

  @Field({ nullable: true })
  @Prop()
  afterImagePublicId?: string;

  @Field({ nullable: true })
  @Prop()
  transformationStory?: string; // Short story: "Lost 40lbs in 12 weeks"

  @Field({ nullable: true })
  @Prop()
  weightLost?: number; // in lbs

  @Field({ nullable: true })
  @Prop()
  bodyFatLost?: number; // in percentage points

  @Field({ nullable: true })
  @Prop()
  program?: string; // e.g., 'Strength + Cardio', 'Keto', 'IF + Running'

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String] })
  hashtags?: string[]; // Auto-generated or custom hashtags

  @Field()
  @Prop({ default: 'pending' })
  status: string; // 'pending' | 'processing' | 'completed' | 'failed'

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: [] })
  videoIds: string[]; // Generated video IDs

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const TransformationSchema = SchemaFactory.createForClass(Transformation);
