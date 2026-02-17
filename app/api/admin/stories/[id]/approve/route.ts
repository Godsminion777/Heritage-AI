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
        status: 'APPROVED',
        approvedAt: new Date(),
        approvedBy: user.id,
      },
    });

    // Create moderation action record
    await prisma.moderationAction.create({
      data: {
        storyId: params.id,
        moderatorId: user.id,
        action: 'APPROVE',
      },
    });

    return NextResponse.json(updatedStory);
  } catch (error: any) {
    console.error('Approve story error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to approve story' },
      { status: 500 }
    );
  }
}
