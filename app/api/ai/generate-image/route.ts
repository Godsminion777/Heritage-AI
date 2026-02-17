import { NextRequest, NextResponse } from 'next/server';
import { generateIllustration, generateBookCover } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, prompt, title, culture } = body;

    if (type === 'illustration') {
      if (!prompt) {
        return NextResponse.json(
          { error: 'Prompt is required for illustration' },
          { status: 400 }
        );
      }
      const result = await generateIllustration(prompt);
      return NextResponse.json({ image: result });
    } else if (type === 'bookCover') {
      if (!title || !culture) {
        return NextResponse.json(
          { error: 'Title and culture are required for book cover' },
          { status: 400 }
        );
      }
      const result = await generateBookCover(title, culture);
      return NextResponse.json({ image: result });
    } else {
      return NextResponse.json(
        { error: 'Invalid type. Use "illustration" or "bookCover"' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Image generation failed' },
      { status: 500 }
    );
  }
}
