import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Transformation, TransformationSchema } from './entities/transformation.entity';
import { TransformationsService } from './transformations.service';
import { TransformationsResolver } from './transformations.resolver';
import { CoachesModule } from '../coaches/coaches.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Transformation.name, schema: TransformationSchema }]),
    CoachesModule,
  ],
  providers: [TransformationsService, TransformationsResolver],
  exports: [TransformationsService],
})
export class TransformationsModule {}
