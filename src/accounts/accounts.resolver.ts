import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { Account } from './entities/account.entity';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Coach } from '../coaches/entities/coach.entity';

@Resolver(() => Account)
export class AccountsResolver {
  constructor(private accountsService: AccountsService) {}

  @Query(() => [Account])
  @UseGuards(GqlAuthGuard)
  async myAccounts(@CurrentUser() user: Coach): Promise<Account[]> {
    return this.accountsService.findAllByCoach(user._id.toString());
  }

  @Mutation(() => Account)
  @UseGuards(GqlAuthGuard)
  async connectSocialAccount(
    @CurrentUser() user: Coach,
    @Args('platform') platform: string,
    @Args('username') username: string,
    @Args('accessToken') accessToken: string,
    @Args('refreshToken', { nullable: true }) refreshToken?: string,
  ): Promise<Account> {
    return this.accountsService.create(user._id.toString(), platform, username, accessToken, refreshToken);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async disconnectSocialAccount(
    @CurrentUser() user: Coach,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.accountsService.disconnect(id);
  }
}
