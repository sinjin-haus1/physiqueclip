import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Coach, CoachSchema } from './entities/coach.entity';
import { CoachesService } from './coaches.service';
import { CoachesResolver } from './coaches.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Coach.name, schema: CoachSchema }]),
  ],
  providers: [CoachesService, CoachesResolver],
  exports: [CoachesService],
})
export class CoachesModule {}
