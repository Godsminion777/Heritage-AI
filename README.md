<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Heritage AI - Cultural Preservation Platform

A full-stack Next.js application for preserving and sharing cultural heritage through AI-powered translation, transcription, and multimedia storytelling.

## Features

- **Story Archiving**: Record and preserve oral traditions, stories, and cultural artifacts
- **Dialect Translation**: AI-powered translation for less-studied dialects (Jamaican Patois, Haitian Creole, etc.)
- **Admin Moderation**: Content approval system before public visibility
- **Cultural Knowledge Database**: Curated database of niche cultural beliefs and practices
- **Multimedia Support**: Audio, video, image, and document uploads
- **User Authentication**: NextAuth.js with Google OAuth and email/password
- **Database Backups**: Automated backup system with S3 integration

## Technology Stack

- **Frontend**: Next.js 14+, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **File Storage**: AWS S3 / Cloudflare R2
- **AI**: Google Gemini API

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Google Gemini API key
- (Optional) AWS S3 credentials for file storage

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```
DATABASE_URL="postgresql://user:password@localhost:5432/heritage_ai"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
GEMINI_API_KEY="your-gemini-api-key"

# Optional: AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="us-east-1"
S3_BUCKET_NAME="heritage-ai-uploads"
BACKUP_S3_BUCKET="heritage-ai-backups"

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

3. Set up the database:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── ai/           # AI service endpoints
│   │   ├── admin/        # Admin endpoints
│   │   ├── auth/         # Authentication
│   │   ├── stories/      # Story CRUD
│   │   └── upload/       # File upload
│   ├── admin/            # Admin dashboard
│   └── page.tsx          # Home page
├── components/           # React components
├── lib/                  # Utility libraries
│   ├── ai/              # AI model abstraction
│   ├── gemini.ts        # Gemini service
│   ├── prisma.ts        # Prisma client
│   └── s3.ts            # File storage
├── prisma/              # Database schema
└── scripts/             # Utility scripts
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Database

Use a managed PostgreSQL service:
- [Supabase](https://supabase.com)
- [Neon](https://neon.tech)
- [Railway](https://railway.app)
- AWS RDS

### File Storage

Configure S3 or Cloudflare R2 for file storage.

## Backup System

Automated backups can be configured via cron job:

```bash
# Add to crontab (runs daily at 2 AM)
0 2 * * * /path/to/scripts/backup-db.sh
```

Or use the admin API endpoint:
```bash
POST /api/admin/backup
```

## Environment Variables

See `.env.example` for all required environment variables.

## License

Private - All rights reserved
