import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin } from '@/lib/middleware/admin';

// GET /api/cultural-knowledge/[id] - Get single entry
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const knowledge = await prisma.culturalKnowledge.findUnique({
      where: { id: params.id },
    });

    if (!knowledge) {
      return NextResponse.json(
        { error: 'Cultural knowledge entry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(knowledge);
  } catch (error: any) {
    console.error('Get cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch cultural knowledge' },
      { status: 500 }
    );
  }
}

// PUT /api/cultural-knowledge/[id] - Update (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const body = await request.json();
    const {
      title,
      description,
      culture,
      dialect,
      category,
      example,
      context,
      relatedTerms,
      source,
      tags,
    } = body;

    const knowledge = await prisma.culturalKnowledge.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(culture && { culture }),
        ...(dialect !== undefined && { dialect }),
        ...(category && { category }),
        ...(example !== undefined && { example }),
        ...(context && { context }),
        ...(relatedTerms && { relatedTerms }),
        ...(source !== undefined && { source }),
        ...(tags && { tags }),
      },
    });

    return NextResponse.json(knowledge);
  } catch (error: any) {
    console.error('Update cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update cultural knowledge' },
      { status: 500 }
    );
  }
}

// DELETE /api/cultural-knowledge/[id] - Delete (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    await prisma.culturalKnowledge.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete cultural knowledge' },
      { status: 500 }
    );
  }
}
