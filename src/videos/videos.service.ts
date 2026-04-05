import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Video, VideoDocument, VideoStyle } from './entities/video.entity';
import { CreateVideoInput } from './dto/create-video.input';
import { VideoGeneratorService } from './video-generator.service';
import { CoachesService } from '../coaches/coaches.service';
import { TransformationsService } from '../transformations/transformations.service';

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
    private videoGeneratorService: VideoGeneratorService,
    private coachesService: CoachesService,
    private transformationsService: TransformationsService,
  ) {}

  async create(coachId: string, input: CreateVideoInput): Promise<Video> {
    const video = new this.videoModel({
      coachId: new Types.ObjectId(coachId),
      transformationId: new Types.ObjectId(input.transformationId),
      ...input,
      status: 'pending',
    });
    const saved = await video.save();
    
    // Trigger async video generation
    this.videoGeneratorService.generateVideo(saved._id.toString()).catch(console.error);
    
    return saved;
  }

  async findAllByCoach(coachId: string): Promise<Video[]> {
    return this.videoModel.find({ coachId: new Types.ObjectId(coachId) }).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Video> {
    return this.videoModel.findById(id).exec();
  }

  async updateStatus(id: string, status: string): Promise<Video> {
    return this.videoModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }

  async markComplete(id: string, outputUrl: string, thumbnailUrl?: string): Promise<Video> {
    return this.videoModel.findByIdAndUpdate(
      id,
      { status: 'completed', outputUrl, thumbnailUrl },
      { new: true },
    ).exec();
  }

  async delete(id: string): Promise<boolean> {
    await this.videoModel.findByIdAndDelete(id);
    return true;
  }

  async updatePlatformStatus(id: string, platform: string, status: string): Promise<Video> {
    const video = await this.videoModel.findById(id).exec();
    const platformStatuses = video.platformStatuses.filter(p => !p.startsWith(platform));
    platformStatuses.push(`${platform}:${status}`);
    return this.videoModel.findByIdAndUpdate(id, { platformStatuses }, { new: true }).exec();
  }
}
