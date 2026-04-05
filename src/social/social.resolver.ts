import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SocialService, PostResult } from './social.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Coach } from '../coaches/entities/coach.entity';

@Resolver()
export class SocialResolver {
  constructor(private socialService: SocialService) {}

  @Mutation(() => [PostResult])
  @UseGuards(GqlAuthGuard)
  async postVideo(
    @CurrentUser() user: Coach,
    @Args('videoId') videoId: string,
    @Args('platforms', { type: () => [String] }) platforms: string[],
    @Args('caption', { nullable: true }) caption?: string,
    @Args('hashtags', { type: () => [String], nullable: true }) hashtags?: string[],
  ): Promise<PostResult[]> {
    return this.socialService.postToPlatforms(videoId, platforms, caption, hashtags);
  }
}
