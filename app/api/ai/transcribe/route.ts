import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { base64Audio, mimeType } = body;

    if (!base64Audio || !mimeType) {
      return NextResponse.json(
        { error: 'Audio data and mime type are required' },
        { status: 400 }
      );
    }

    const result = await transcribeAudio(base64Audio, mimeType);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: error.message || 'Transcription failed' },
        { status: 500 }
    );
  }
}
