import { Module } from '@nestjs/common';
import { SocialService } from './social.service';
import { SocialResolver } from './social.resolver';
import { VideosModule } from '../videos/videos.module';
import { AccountsModule } from '../accounts/accounts.module';

@Module({
  imports: [VideosModule, AccountsModule],
  providers: [SocialService, SocialResolver],
  exports: [SocialService],
})
export class SocialModule {}
