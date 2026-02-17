import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin } from '@/lib/middleware/admin';

// GET /api/cultural-knowledge - Search/filter cultural knowledge entries
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const culture = searchParams.get('culture');
    const dialect = searchParams.get('dialect');
    const category = searchParams.get('category');
    const verified = searchParams.get('verified');

    const where: any = {};
    
    if (culture) {
      where.culture = { contains: culture, mode: 'insensitive' };
    }
    if (dialect) {
      where.dialect = { contains: dialect, mode: 'insensitive' };
    }
    if (category) {
      where.category = { contains: category, mode: 'insensitive' };
    }
    if (verified !== null) {
      where.verified = verified === 'true';
    }

    const knowledge = await prisma.culturalKnowledge.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(knowledge);
  } catch (error: any) {
    console.error('Get cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch cultural knowledge' },
      { status: 500 }
    );
  }
}

// POST /api/cultural-knowledge - Create new entry (admin/verified users only)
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

    if (!title || !description || !culture || !category) {
      return NextResponse.json(
        { error: 'Title, description, culture, and category are required' },
        { status: 400 }
      );
    }

    // Only admins can create verified entries directly
    const verified = (user as any).role === 'ADMIN' || (user as any).role === 'MODERATOR';

    const knowledge = await prisma.culturalKnowledge.create({
      data: {
        title,
        description,
        culture,
        dialect: dialect || null,
        category,
        example: example || null,
        context,
        relatedTerms: relatedTerms || [],
        source: source || null,
        tags: tags || [],
        verified,
        verifiedBy: verified ? user.id : null,
        verifiedAt: verified ? new Date() : null,
      },
    });

    return NextResponse.json(knowledge, { status: 201 });
  } catch (error: any) {
    console.error('Create cultural knowledge error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create cultural knowledge' },
      { status: 500 }
    );
  }
}
