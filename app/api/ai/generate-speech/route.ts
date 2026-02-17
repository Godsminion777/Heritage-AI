import { NextRequest, NextResponse } from 'next/server';
import { generateSpeech } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const result = await generateSpeech(text);
    return NextResponse.json({ audio: result });
  } catch (error: any) {
    console.error('Speech generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Speech generation failed' },
      { status: 500 }
    );
  }
}
