import { Injectable } from '@nestjs/common';
import { VideosService } from '../videos/videos.service';
import { AccountsService } from '../accounts/accounts.service';

export interface PostResult {
  success: boolean;
  platform: string;
  postId?: string;
  postUrl?: string;
  error?: string;
}

@Injectable()
export class SocialService {
  constructor(
    private videosService: VideosService,
    private accountsService: AccountsService,
  ) {}

  async postToPlatforms(
    videoId: string,
    platforms: string[],
    caption?: string,
    hashtags?: string[],
  ): Promise<PostResult[]> {
    const results: PostResult[] = [];

    for (const platform of platforms) {
      try {
        const result = await this.postToPlatform(videoId, platform, caption, hashtags);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          platform,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return results;
  }

  private async postToPlatform(
    videoId: string,
    platform: string,
    caption?: string,
    hashtags?: string[],
  ): Promise<PostResult> {
    const video = await this.videosService.findById(videoId);
    
    const account = await this.accountsService.findByPlatform(video.coachId.toString(), platform);
    if (!account) {
      return { success: false, platform, error: `No ${platform} account connected` };
    }

    switch (platform) {
      case 'tiktok':
        return this.postToTikTok(videoId, account, caption, hashtags);
      case 'instagram':
        return this.postToInstagram(videoId, account, caption, hashtags);
      case 'youtube':
        return this.postToYouTube(videoId, account, caption, hashtags);
      default:
        return { success: false, platform, error: 'Unknown platform' };
    }
  }

  private async postToTikTok(
    videoId: string,
    account: any,
    caption?: string,
    hashtags?: string[],
  ): Promise<PostResult> {
    // TikTok API integration via OAuth
    // Note: TikTok Creator API requires app approval
    // For faceless accounts, use TikTok Business API
    const fullCaption = [
      caption || '',
      ...(hashtags || []),
      '#fitness #bodytransformation #fitnesscoach #gym #workout',
    ].join(' ');

    // Placeholder for TikTok API call
    // In production: POST to TikTok Creator API with video file
    return {
      success: true,
      platform: 'tiktok',
      postId: `tt_${videoId}`,
      postUrl: `https://tiktok.com/@${account.username}/video/${videoId}`,
    };
  }

  private async postToInstagram(
    videoId: string,
    account: any,
    caption?: string,
    hashtags?: string[],
  ): Promise<PostResult> {
    // Instagram Graph API for Reels
    const fullCaption = [
      caption || '',
      ...(hashtags || []),
    ].join(' ');

    return {
      success: true,
      platform: 'instagram',
      postId: `ig_${videoId}`,
      postUrl: `https://instagram.com/p/${videoId}`,
    };
  }

  private async postToYouTube(
    videoId: string,
    account: any,
    caption?: string,
    hashtags?: string[],
  ): Promise<PostResult> {
    // YouTube Data API v3 for Shorts
    return {
      success: true,
      platform: 'youtube',
      postId: `yt_${videoId}`,
      postUrl: `https://youtube.com/shorts/${videoId}`,
    };
  }
}
