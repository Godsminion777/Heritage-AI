import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/admin';

// POST /api/cultural-knowledge/verify - Verify entry (admin/cultural expert only)
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const { user } = auth;
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Entry ID is required' },
        { status: 400 }
      );
    }

    const knowledge = await prisma.culturalKnowledge.update({
      where: { id },
      data: {
        verified: true,
        verifiedBy: user.id,
        verifiedAt: new Date(),
      },
    });

    return NextResponse.json(knowledge);
  } catch (error: any) {
    console.error('Verify cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to verify cultural knowledge' },
      { status: 500 }
    );
  }
}
