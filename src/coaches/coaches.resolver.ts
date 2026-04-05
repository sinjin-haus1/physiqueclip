import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CoachesService } from './coaches.service';
import { Coach } from './entities/coach.entity';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => Coach)
export class CoachesResolver {
  constructor(private coachesService: CoachesService) {}

  @Query(() => Coach)
  @UseGuards(GqlAuthGuard)
  async me(@CurrentUser() user: Coach): Promise<Coach> {
    return this.coachesService.findById(user._id.toString());
  }

  @Query(() => Coach)
  async coach(@Args('id') id: string): Promise<Coach> {
    return this.coachesService.findById(id);
  }

  @Mutation(() => Coach)
  @UseGuards(GqlAuthGuard)
  async updateCoach(
    @CurrentUser() user: Coach,
    @Args('name') name?: string,
    @Args('gymName') gymName?: string,
    @Args('specialty') specialty?: string,
  ): Promise<Coach> {
    return this.coachesService.updateCoach(user._id.toString(), { name, gymName, specialty });
  }
}
