import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/admin';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const { user } = auth;
    const body = await request.json();
    const { reason } = body;

    const story = await prisma.story.findUnique({
      where: { id: params.id },
    });

    if (!story) {
      return NextResponse.json(
        { error: 'Story not found' },
        { status: 404 }
      );
    }

    const updatedStory = await prisma.story.update({
      where: { id: params.id },
      data: {
        status: 'REJECTED',
        rejectionReason: reason || 'Story did not meet community guidelines',
      },
    });

    // Create moderation action record
    await prisma.moderationAction.create({
      data: {
        storyId: params.id,
        moderatorId: user.id,
        action: 'REJECT',
        reason: reason || 'Story did not meet community guidelines',
      },
    });

    return NextResponse.json(updatedStory);
  } catch (error: any) {
    console.error('Reject story error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to reject story' },
      { status: 500 }
    );
  }
}
