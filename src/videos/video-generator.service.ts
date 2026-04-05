import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { Video, VideoDocument, VideoStyle } from './entities/video.entity';
import { VideosService } from './videos.service';
import { TransformationsService } from '../transformations/transformations.service';
import { CoachesService } from '../coaches/coaches.service';
import { v4 as uuidv4 } from 'uuid';
import { exec } from 'child_process';
import { promisify } from 'util';
import OpenAI from 'openai';

const execAsync = promisify(exec);

@Injectable()
export class VideoGeneratorService {
  private openai: OpenAI;
  private outputDir: string;

  constructor(
    private configService: ConfigService,
    private videosService: VideosService,
    private transformationsService: TransformationsService,
    private coachesService: CoachesService,
  ) {
    this.openai = new OpenAI({ apiKey: this.configService.get('OPENAI_API_KEY') });
    this.outputDir = path.join(process.cwd(), 'uploads', 'videos');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async generateVideo(videoId: string): Promise<void> {
    const video = await (VideosService as any).findById?.(videoId) || 
      await this.videosService.findById(videoId);
    
    if (!video) throw new Error('Video not found');

    await this.videosService.updateStatus(videoId, 'processing');

    try {
      const transformation = await this.transformationsService.findById(
        video.transformationId.toString(),
      );
      const coach = await this.coachesService.findById(video.coachId.toString());

      // Generate hook text via OpenAI
      const hookText = await this.generateHookText(transformation, coach);

      // Generate voiceover via TTS
      const voiceoverPath = await this.generateVoiceover(hookText, videoId);

      // Generate captions
      const captionText = hookText;

      // Run FFmpeg video generation
      const outputPath = await this.buildVideo(
        transformation.beforeImageUrl,
        transformation.afterImageUrl,
        videoId,
        video.style,
        captionText,
        voiceoverPath,
      );

      // Update video record
      const thumbnailPath = outputPath.replace('.mp4', '_thumb.jpg');
      await this.videosService.markComplete(videoId, outputPath, thumbnailPath);
      
      // Link video to transformation
      await this.transformationsService.addVideoId(transformation._id.toString(), videoId);
    } catch (error) {
      console.error('Video generation failed:', error);
      await this.videosService.updateStatus(videoId, 'failed');
    }
  }

  private async generateHookText(transformation: any, coach: any): Promise<string> {
    if (!this.openai.apiKey) {
      const weight = transformation.weightLost ? `${transformation.weightLost}lbs lost` : '';
      const duration = transformation.duration;
      return `${transformation.clientName} ${weight} in ${duration} with @${coach.gymName || coach.name}`.trim();
    }

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You write short, viral TikTok hook lines for body transformation videos. 
Rules: Max 15 words. Punchy. No emojis. Focus on the RESULTS. No "I can't believe" or "Here's how".
Example hooks:
- "32lbs down in 16 weeks. No surgery."
- "His body changed in 90 days. Here's how."
- "Lost 45lbs in 3 months. Real client."`
          },
          {
            role: 'user',
            content: `Write a viral hook for this transformation:
Client: ${transformation.clientName}
Duration: ${transformation.duration}
Weight lost: ${transformation.weightLost || 'N/A'}lbs
Program: ${transformation.program || 'Custom fitness program'}
Coach: ${coach.name} ${coach.gymName ? `at ${coach.gymName}` : ''}`
          }
        ],
        max_tokens: 60,
        temperature: 0.9,
      });
      return completion.choices[0].message.content?.trim() || `${transformation.clientName}'s ${transformation.duration} transformation`;
    } catch {
      return `${transformation.clientName} — ${transformation.duration} transformation`;
    }
  }

  private async generateVoiceover(text: string, videoId: string): Promise<string> {
    const voiceoverDir = path.join(this.outputDir, 'voiceovers');
    if (!fs.existsSync(voiceoverDir)) fs.mkdirSync(voiceoverDir, { recursive: true });
    const outputPath = path.join(voiceoverDir, `${videoId}.mp3`);

    if (!this.openai.apiKey) {
      // Placeholder - generate silent audio or skip
      return '';
    }

    try {
      const mp3 = await this.openai.audio.speech.create({
        model: 'tts-1',
        voice: 'onyx', // Deep, authoritative male voice for fitness
        input: text,
        response_format: 'mp3',
      });
      const buffer = Buffer.from(await mp3.arrayBuffer());
      fs.writeFileSync(outputPath, buffer);
      return outputPath;
    } catch (error) {
      console.error('TTS generation failed:', error);
      return '';
    }
  }

  private async buildVideo(
    beforeImageUrl: string,
    afterImageUrl: string,
    videoId: string,
    style: VideoStyle,
    captionText: string,
    voiceoverPath: string,
  ): Promise<string> {
    const outputPath = path.join(this.outputDir, `${videoId}.mp4`);
    const workDir = path.join(this.outputDir, 'work', videoId);
    fs.mkdirSync(workDir, { recursive: true });

    // Download images to temp files
    const beforePath = path.join(workDir, 'before.jpg');
    const afterPath = path.join(workDir, 'after.jpg');
    
    await this.downloadImage(beforeImageUrl, beforePath);
    await this.downloadImage(afterImageUrl, afterPath);

    // Generate styled text overlays based on style
    const overlayText = this.getStyleOverlayText(style, captionText);

    // Build FFmpeg command
    // Strategy: Ken Burns effect (pan+zoom) on before/after images, transition, text overlay
    const hasVoiceover = voiceoverPath && fs.existsSync(voiceoverPath);

    return new Promise((resolve, reject) => {
      const filters = this.buildFFmpegFilters(beforePath, afterPath, overlayText, style);

      const command = ffmpeg()
        .input(`color=c=black:s=1080x1920:d=0.5`)
        .input(beforePath)
        .input(afterPath)
        .inputFormat('lavfi')
        .complexFilter(filters)
        .outputOptions([
          '-c:v libx264',
          '-preset fast',
          '-crf 23',
          '-pix_fmt yuv420p',
          '-shortest',
        ])
        .output(outputPath)
        .on('end', () => {
          // Cleanup work dir
          fs.rmSync(workDir, { recursive: true, force: true });
          resolve(outputPath);
        })
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          reject(err);
        });

      if (hasVoiceover) {
        command.input(voiceoverPath).audioFilters('volume=0.8');
      }

      command.run();
    });
  }

  private buildFFmpegFilters(beforePath: string, afterPath: string, text: string, style: VideoStyle): string[] {
    // Build complex filter for Ken Burns + transitions + text
    const filters: string[] = [];

    // Style-specific colors and fonts
    const styleColors: Record<VideoStyle, { bg: string; text: string; accent: string }> = {
      [VideoStyle.INTENSE]: { bg: 'black', text: 'white', accent: 'red' },
      [VideoStyle.MINIMAL]: { bg: 'white', text: 'black', accent: 'gray' },
      [VideoStyle.MOTIVATIONAL]: { bg: 'black', text: 'gold', accent: 'orange' },
      [VideoStyle.STATS]: { bg: 'darkblue', text: 'white', accent: 'cyan' },
      [VideoStyle.JOURNEY]: { bg: 'black', text: 'white', accent: 'blue' },
    };

    const colors = styleColors[style] || styleColors[VideoStyle.INTENSE];

    // Before image with Ken Burns (scale 1.0 → 1.05 over 3s)
    filters.push(`${beforePath}`);
    filters.push(`scale=1080:1920:force_original_aspect_ratio=increase`);
    filters.push(`crop=1080:1920`);
    filters.push(`zoompan=z='min(zoom+0.0005,1.05)':d=75:s=1080x1920`);
    filters.push(`setsar=1`);
    filters.push(`trim=0:3`);
    filters.push(`setpts=PTS-STARTPTS+0/TB`);

    // After image with Ken Burns (reverse zoom)
    filters.push(`[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='max(1.0,zoom-0.0005)':d=75:s=1080x1920,setsar=1,trim=0:3,setpts=PTS-STARTPTS+3/TB`);

    // Text overlay
    filters.push(`drawtext=text='${text.replace(/'/g, "\\'")}':fontsize=60:fontcolor=${colors.text}:x=(w-text_w)/2:y=h-300:enable='between(t,0,6)',format=yuv420p`);

    return filters;
  }

  private getStyleOverlayText(style: VideoStyle, captionText: string): string {
    const stylePrefixes: Record<VideoStyle, string> = {
      [VideoStyle.INTENSE]: '💪 ',
      [VideoStyle.MINIMAL]: '',
      [VideoStyle.MOTIVATIONAL]: '🔥 ',
      [VideoStyle.STATS]: '📊 ',
      [VideoStyle.JOURNEY]: '⏳ ',
    };
    return stylePrefixes[style] + captionText;
  }

  private async downloadImage(url: string, outputPath: string): Promise<void> {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to download ${url}`);
      const buffer = await response.arrayBuffer();
      fs.writeFileSync(outputPath, Buffer.from(buffer));
    } catch {
      // If URL is a local path or fails, copy placeholder
      if (fs.existsSync(url)) {
        fs.copyFileSync(url, outputPath);
      }
    }
  }
}
