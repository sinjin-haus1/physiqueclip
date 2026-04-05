import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { CoachesModule } from './coaches/coaches.module';
import { TransformationsModule } from './transformations/transformations.module';
import { VideosModule } from './videos/videos.module';
import { SocialModule } from './social/social.module';
import { AccountsModule } from './accounts/accounts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/physiqueclip'),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: process.env.NODE_ENV !== 'production',
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    CoachesModule,
    TransformationsModule,
    VideosModule,
    SocialModule,
    AccountsModule,
  ],
})
export class AppModule {}
