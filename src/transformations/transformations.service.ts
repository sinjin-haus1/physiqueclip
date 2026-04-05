import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transformation, TransformationDocument } from './entities/transformation.entity';
import { CreateTransformationInput } from './dto/create-transformation.input';
import { CoachesService } from '../coaches/coaches.service';

@Injectable()
export class TransformationsService {
  constructor(
    @InjectModel(Transformation.name) private transformationModel: Model<TransformationDocument>,
    private coachesService: CoachesService,
  ) {}

  async create(coachId: string, input: CreateTransformationInput): Promise<Transformation> {
    const transformation = new this.transformationModel({
      coachId: new Types.ObjectId(coachId),
      ...input,
    });
    const saved = await transformation.save();
    await this.coachesService.addTransformation(coachId, saved._id.toString());
    return saved;
  }

  async findAllByCoach(coachId: string): Promise<Transformation[]> {
    return this.transformationModel.find({ coachId: new Types.ObjectId(coachId) }).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Transformation> {
    return this.transformationModel.findById(id).exec();
  }

  async updateStatus(id: string, status: string): Promise<Transformation> {
    return this.transformationModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }

  async addVideoId(id: string, videoId: string): Promise<Transformation> {
    return this.transformationModel.findByIdAndUpdate(
      id,
      { $push: { videoIds: videoId }, $set: { status: 'completed' } },
      { new: true },
    ).exec();
  }

  async delete(id: string): Promise<boolean> {
    await this.transformationModel.findByIdAndDelete(id);
    return true;
  }

  // Generate fitness hashtags based on transformation data
  generateHashtags(input: CreateTransformationInput): string[] {
    const hashtags: string[] = ['#transformation', '#fitness', '#bodytransformation'];
    
    if (input.program) {
      const programMap: Record<string, string> = {
        'strength': '#strengthtraining',
        'cardio': '#cardio',
        'keto': '#keto',
        'if': '#intermittentfasting',
        'pilates': '#pilates',
        'crossfit': '#crossfit',
        'running': '#running',
      };
      const program = input.program.toLowerCase();
      Object.entries(programMap).forEach(([key, tag]) => {
        if (program.includes(key)) hashtags.push(tag);
      });
    }

    if (input.weightLost) {
      hashtags.push(`#${input.weightLost}lbtransformation`);
      hashtags.push('#weightloss');
    }

    if (input.bodyFatLost) {
      hashtags.push(`#bodyfat`);
    }

    hashtags.push('#beforeandafter');
    hashtags.push('#progressnotperfection');
    hashtags.push('#coach');

    return hashtags.slice(0, 10); // Max 10 hashtags
  }
}
