# PhysiqueClip 💪

> Faceless AI video generator for fitness coaches — turn body transformation before/after photos into viral TikTok, Instagram Reels, and YouTube Shorts clips.

## What It Does

Fitness coaches upload before/after photos of client transformations. PhysiqueClip generates faceless, viral-ready short-form videos with:

- **Ken Burns pan/zoom effects** on before & after photos
- **AI-generated hook text** optimized for TikTok virality
- **Text-to-speech voiceover** in a deep fitness-coach voice
- **Trending hashtag suggestions** auto-generated from transformation data
- **5 visual styles** — Intense, Minimal, Motivational, Stats, Journey
- **One-click posting** to TikTok, Instagram, and YouTube Shorts

## Why Faceless?

Client privacy is paramount. No faces shown — only the transformation journey. Coaches can showcase results without disclosing identities.

## Tech Stack

- **Backend:** NestJS + TypeScript + GraphQL (Apollo)
- **Database:** MongoDB + Mongoose
- **Video:** FFmpeg for rendering
- **AI:** OpenAI GPT-4o-mini (hooks) + TTS-1 (voiceover)
- **Storage:** Cloudinary (images + videos)
- **Social APIs:** TikTok Creator API, Instagram Graph API, YouTube Data API

## Quick Start

```bash
# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your API keys

# Start MongoDB (Docker recommended)
docker run -d -p 27017:27017 --name physiqueclip-mongo mongo:latest

# Run in development
npm run start:dev
```

## GraphQL Playground

Available at `http://localhost:4000/api/graphql` in development.

## Project Structure

```
src/
├── app/              # Root module
├── auth/             # JWT authentication (register, login)
├── coaches/          # Fitness coach profiles
├── transformations/  # Before/after transformation sets
├── videos/           # Generated video clips
├── social/           # TikTok, Instagram, YouTube posting
└── accounts/         # Connected social accounts
```

## Video Styles

| Style | Vibe | Best For |
|-------|------|----------|
| `INTENSE` | Bold, red accents, dramatic | Bodybuilders, strength coaches |
| `MINIMAL` | Clean white text, subtle | High-end personal trainers |
| `MOTIVATIONAL` | Epic music, gold accents | Transformation stories |
| `STATS` | Data overlays, charts | Evidence-based coaches |
| `JOURNEY` | Timeline progression | Long-term client journeys |

## License

MIT — © 2026 sinjin.haus
