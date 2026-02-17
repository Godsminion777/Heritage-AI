import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/admin';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const stories = await prisma.story.findMany({
      where: { status: 'PENDING' },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        segments: true,
        attachments: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(stories);
  } catch (error: any) {
    console.error('Get pending stories error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch pending stories' },
      { status: 500 }
    );
  }
}
