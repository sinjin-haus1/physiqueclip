import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coach } from './entities/coach.entity';

@Injectable()
export class CoachesService {
  constructor(@InjectModel(Coach.name) private coachModel: Model<Coach>) {}

  async findById(id: string): Promise<Coach> {
    return this.coachModel.findById(id).select('-password').exec();
  }

  async findByEmail(email: string): Promise<Coach> {
    return this.coachModel.findOne({ email }).select('-password').exec();
  }

  async updateCoach(id: string, update: Partial<Coach>): Promise<Coach> {
    return this.coachModel.findByIdAndUpdate(id, update, { new: true }).select('-password').exec();
  }

  async addTransformation(coachId: string, transformationId: string): Promise<void> {
    await this.coachModel.findByIdAndUpdate(coachId, {
      $push: { transformationIds: transformationId },
    });
  }

  async addVideo(coachId: string, videoId: string): Promise<void> {
    await this.coachModel.findByIdAndUpdate(coachId, {
      $push: { videoIds: videoId },
    });
  }
}
