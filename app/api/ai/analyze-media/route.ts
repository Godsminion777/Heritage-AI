import { NextRequest, NextResponse } from 'next/server';
import { analyzeUploadedMedia } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { base64Data, mimeType } = body;

    if (!base64Data || !mimeType) {
      return NextResponse.json(
        { error: 'Media data and mime type are required' },
        { status: 400 }
      );
    }

    const result = await analyzeUploadedMedia(base64Data, mimeType);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Media analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Media analysis failed' },
      { status: 500 }
    );
  }
}
