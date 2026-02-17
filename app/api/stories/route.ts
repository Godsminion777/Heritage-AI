import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware/admin';
import { StoryType, StoryStatus } from '@prisma/client';

// GET /api/stories - Get all stories (filtered by status for public, all for user's own)
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) {
      // Allow unauthenticated access but only show approved stories
      const stories = await prisma.story.findMany({
        where: { status: 'APPROVED' },
        include: {
          segments: { orderBy: { order: 'asc' } },
          attachments: true,
          user: {
            select: { id: true, name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json(stories);
    }

    const { user } = auth;
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');

    // Build where clause
    const where: any = {};
    
    // If requesting own stories, show all statuses
    if (userId === user.id || (user as any).role === 'ADMIN' || (user as any).role === 'MODERATOR') {
      if (status) {
        where.status = status as StoryStatus;
      }
      if (userId) {
        where.userId = userId;
      }
    } else {
      // Public: only approved stories
      where.status = 'APPROVED';
    }

    const stories = await prisma.story.findMany({
      where,
      include: {
        segments: { orderBy: { order: 'asc' } },
        attachments: true,
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(stories);
  } catch (error: any) {
    console.error('Get stories error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stories' },
      { status: 500 }
    );
  }
}

// POST /api/stories - Create a new story
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const { user } = auth;
    const body = await request.json();

    const {
      title,
      author,
      location,
      culture,
      ageGroup,
      dialectName,
      originalText,
      translatedText,
      culturalContext,
      tags,
      sourceType,
      slangExplanations,
      segments,
      attachments,
      mediaUrl,
      coverImageUrl,
      generatedVideoUrl,
      audioUrl,
    } = body;

    if (!title || !translatedText) {
      return NextResponse.json(
        { error: 'Title and translated text are required' },
        { status: 400 }
      );
    }

    const story = await prisma.story.create({
      data: {
        title,
        author: author || user.name || 'Anonymous',
        location: location || '',
        culture: culture || 'Unknown',
        ageGroup: ageGroup || 'General',
        dialectName: dialectName || '',
        originalText: originalText || '',
        translatedText,
        culturalContext: culturalContext || '',
        tags: tags || [],
        sourceType: (sourceType || 'TEXT').toUpperCase() as StoryType,
        status: 'PENDING', // All new stories start as pending
        slangExplanations: slangExplanations || [],
        mediaUrl,
        coverImageUrl,
        generatedVideoUrl,
        audioUrl,
        userId: user.id,
        segments: {
          create: (segments || []).map((seg: any, index: number) => ({
            original: seg.original || '',
            translated: seg.translated || '',
            illustrationUrl: seg.illustrationBase64 ? undefined : seg.illustrationUrl,
            audioUrl: seg.audioBase64 ? undefined : seg.audioUrl,
            order: index,
          })),
        },
        attachments: {
          create: (attachments || []).map((att: any) => ({
            name: att.name,
            mimeType: att.mimeType,
            url: att.url || att.data ? undefined : att.url,
            size: att.size || 0,
          })),
        },
      },
      include: {
        segments: true,
        attachments: true,
      },
    });

    return NextResponse.json(story, { status: 201 });
  } catch (error: any) {
    console.error('Create story error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create story' },
      { status: 500 }
    );
  }
}
