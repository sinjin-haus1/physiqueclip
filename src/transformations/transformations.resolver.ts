import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TransformationsService } from './transformations.service';
import { Transformation } from './entities/transformation.entity';
import { CreateTransformationInput } from './dto/create-transformation.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Coach } from '../coaches/entities/coach.entity';

@Resolver(() => Transformation)
export class TransformationsResolver {
  constructor(private transformationsService: TransformationsService) {}

  @Query(() => [Transformation])
  @UseGuards(GqlAuthGuard)
  async myTransformations(@CurrentUser() user: Coach): Promise<Transformation[]> {
    return this.transformationsService.findAllByCoach(user._id.toString());
  }

  @Query(() => Transformation)
  async transformation(@Args('id', { type: () => ID }) id: string): Promise<Transformation> {
    return this.transformationsService.findById(id);
  }

  @Mutation(() => Transformation)
  @UseGuards(GqlAuthGuard)
  async createTransformation(
    @CurrentUser() user: Coach,
    @Args('input') input: CreateTransformationInput,
  ): Promise<Transformation> {
    const hashtags = this.transformationsService.generateHashtags(input);
    return this.transformationsService.create(user._id.toString(), { ...input, hashtags });
  }

  @Mutation(() => Transformation)
  @UseGuards(GqlAuthGuard)
  async deleteTransformation(
    @CurrentUser() user: Coach,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    const transformation = await this.transformationsService.findById(id);
    if (transformation.coachId.toString() !== user._id.toString()) {
      throw new Error('Not authorized');
    }
    return this.transformationsService.delete(id);
  }
}
