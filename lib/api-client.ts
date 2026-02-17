import { TranslationResult } from '../types';

const API_BASE = '/api/ai';

export const translateDialect = async (text: string, dialect: string): Promise<TranslationResult> => {
  const response = await fetch(`${API_BASE}/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, dialect }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Translation failed');
  }
  return response.json();
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<{ text: string, dialect: string }> => {
  const response = await fetch(`${API_BASE}/transcribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Audio, mimeType }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Transcription failed');
  }
  return response.json();
};

export const analyzeUploadedMedia = async (base64Data: string, mimeType: string): Promise<TranslationResult> => {
  const response = await fetch(`${API_BASE}/analyze-media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Data, mimeType }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Media analysis failed');
  }
  return response.json();
};

export const generateCinematicVideo = async (prompt: string): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-video`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) {
    const error = await response.json();
    console.error('Video generation error:', error);
    return undefined;
  }
  const data = await response.json();
  return data.video;
};

export const generateIllustration = async (prompt: string): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'illustration', prompt }),
  });
  if (!response.ok) {
    console.error('Illustration generation failed');
    return undefined;
  }
  const data = await response.json();
  return data.image;
};

export const generateBookCover = async (title: string, culture: string): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'bookCover', title, culture }),
  });
  if (!response.ok) {
    console.error('Book cover generation failed');
    return undefined;
  }
  const data = await response.json();
  return data.image;
};

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-speech`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    console.error('Speech generation failed');
    return undefined;
  }
  const data = await response.json();
  return data.audio;
};

export const getCulturalGuideResponse = async (query: string, history: any[]): Promise<string> => {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, history }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Chat failed');
  }
  const data = await response.json();
  return data.response || "The ancestors are quiet right now. Please try again shortly.";
};
