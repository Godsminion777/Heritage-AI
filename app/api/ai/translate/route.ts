import { NextRequest, NextResponse } from 'next/server';
import { translateDialect } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, dialect } = body;

    if (!text || !dialect) {
      return NextResponse.json(
        { error: 'Text and dialect are required' },
        { status: 400 }
      );
    }

    const result = await translateDialect(text, dialect);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: error.message || 'Translation failed' },
      { status: 500 }
    );
  }
}
