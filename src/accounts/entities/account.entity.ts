import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID } from '@nestjs/graphql';

export type AccountDocument = Account & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Account {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Coach', required: true })
  coachId: Types.ObjectId;

  @Field()
  @Prop({ required: true })
  platform: string; // 'tiktok' | 'instagram' | 'youtube'

  @Field()
  @Prop({ required: true })
  username: string;

  @Field({ nullable: true })
  @Prop()
  displayName?: string;

  @Field({ nullable: true })
  @Prop()
  profileImageUrl?: string;

  @Field()
  @Prop({ required: true })
  accessToken: string;

  @Field({ nullable: true })
  @Prop()
  refreshToken?: string;

  @Field({ nullable: true })
  @Prop()
  tokenExpiresAt?: Date;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Field()
  @Prop({ default: 'connected' })
  status: string; // 'connected' | 'expired' | 'revoked'

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const AccountSchema = SchemaFactory.createForClass(Account);
