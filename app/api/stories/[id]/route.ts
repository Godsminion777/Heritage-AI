import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware/admin';

// GET /api/stories/[id] - Get a single story
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const story = await prisma.story.findUnique({
      where: { id: params.id },
      include: {
        segments: { orderBy: { order: 'asc' } },
        attachments: true,
        user: {
          select: { id: true, name: true, email: true }
        }
      },
    });

    if (!story) {
      return NextResponse.json(
        { error: 'Story not found' },
        { status: 404 }
      );
    }

    // Check if user can view this story
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) {
      // Unauthenticated: only show approved
      if (story.status !== 'APPROVED') {
        return NextResponse.json(
          { error: 'Story not found' },
          { status: 404 }
        );
      }
    } else {
      const { user } = auth;
      // User can see their own stories or approved stories
      if (story.status !== 'APPROVED' && story.userId !== user.id && 
          (user as any).role !== 'ADMIN' && (user as any).role !== 'MODERATOR') {
        return NextResponse.json(
          { error: 'Story not found' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(story);
  } catch (error: any) {
    console.error('Get story error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch story' },
      { status: 500 }
    );
  }
}

// DELETE /api/stories/[id] - Delete a story
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const { user } = auth;
    const story = await prisma.story.findUnique({
      where: { id: params.id },
    });

    if (!story) {
      return NextResponse.json(
        { error: 'Story not found' },
        { status: 404 }
      );
    }

    // Only owner or admin can delete
    if (story.userId !== user.id && 
        (user as any).role !== 'ADMIN' && (user as any).role !== 'MODERATOR') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    await prisma.story.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete story error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete story' },
      { status: 500 }
    );
  }
}
