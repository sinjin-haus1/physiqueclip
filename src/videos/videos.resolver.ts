import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VideosService } from './videos.service';
import { Video } from './entities/video.entity';
import { CreateVideoInput } from './dto/create-video.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Coach } from '../coaches/entities/coach.entity';

@Resolver(() => Video)
export class VideosResolver {
  constructor(private videosService: VideosService) {}

  @Query(() => [Video])
  @UseGuards(GqlAuthGuard)
  async myVideos(@CurrentUser() user: Coach): Promise<Video[]> {
    return this.videosService.findAllByCoach(user._id.toString());
  }

  @Query(() => Video)
  async video(@Args('id', { type: () => ID }) id: string): Promise<Video> {
    return this.videosService.findById(id);
  }

  @Mutation(() => Video)
  @UseGuards(GqlAuthGuard)
  async createVideo(
    @CurrentUser() user: Coach,
    @Args('input') input: CreateVideoInput,
  ): Promise<Video> {
    return this.videosService.create(user._id.toString(), input);
  }

  @Mutation(() => Video)
  @UseGuards(GqlAuthGuard)
  async deleteVideo(
    @CurrentUser() user: Coach,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    const video = await this.videosService.findById(id);
    if (video.coachId.toString() !== user._id.toString()) {
      throw new Error('Not authorized');
    }
    return this.videosService.delete(id);
  }
}
