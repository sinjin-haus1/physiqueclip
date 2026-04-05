import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Video, VideoSchema } from './entities/video.entity';
import { VideosService } from './videos.service';
import { VideosResolver } from './videos.resolver';
import { VideoGeneratorService } from './video-generator.service';
import { TransformationsModule } from '../transformations/transformations.module';
import { CoachesModule } from '../coaches/coaches.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    TransformationsModule,
    CoachesModule,
  ],
  providers: [VideosService, VideosResolver, VideoGeneratorService],
  exports: [VideosService],
})
export class VideosModule {}
