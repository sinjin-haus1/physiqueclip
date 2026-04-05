import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID, Float, registerEnumType } from '@nestjs/graphql';

export enum VideoStyle {
  INTENSE = 'INTENSE',       // Bold text, high contrast, dramatic music
  MINIMAL = 'MINIMAL',       // Clean white text, subtle animations
  MOTIVATIONAL = 'MOTIVATIONAL', // Epic music, inspirational overlays
  STATS = 'STATS',           // Data-heavy, charts, numbers focus
  JOURNEY = 'JOURNEY',       // Timeline style, day-by-day progression
}

registerEnumType(VideoStyle, { name: 'VideoStyle' });

export type VideoDocument = Video & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Video {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Coach', required: true })
  coachId: Types.ObjectId;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Transformation', required: true })
  transformationId: Types.ObjectId;

  @Field()
  @Prop({ required: true })
  title: string;

  @Field()
  @Prop({ required: true })
  outputUrl: string; // Final rendered video URL

  @Field({ nullable: true })
  @Prop()
  thumbnailUrl?: string;

  @Field()
  @Prop({ default: '720p' })
  resolution: string;

  @Field()
  @Prop({ default: 'mp4' })
  format: string;

  @Field(() => VideoStyle)
  @Prop({ type: String, enum: VideoStyle, default: VideoStyle.INTENSE })
  style: VideoStyle;

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: [] })
  hashtags: string[];

  @Field({ nullable: true })
  @Prop()
  voiceoverUrl?: string;

  @Field({ nullable: true })
  @Prop()
  hookText?: string; // Opening hook text for the video

  @Field({ nullable: true })
  @Prop()
  captionText?: string; // Closed-caption text

  @Field({ nullable: true })
  @Prop()
  musicUrl?: string; // Background music URL

  @Field({ nullable: true })
  @Prop()
  musicStyle?: string; // 'epic', 'chill', 'upbeat', 'dramatic'

  @Field()
  @Prop({ default: 'pending' })
  status: string; // 'pending' | 'processing' | 'completed' | 'failed'

  @Field(() => Float, { nullable: true })
  @Prop()
  durationSeconds?: number;

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: [] })
  platformStatuses: string[]; // 'tiktok', 'instagram', 'youtube'

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
