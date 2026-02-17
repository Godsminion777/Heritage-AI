import { TranslationResult } from '@/types';

export interface TranslationModel {
  translate(text: string, dialect: string, culturalContext?: string[]): Promise<TranslationResult>;
  transcribe(audio: Buffer, dialect?: string): Promise<{text: string, dialect: string}>;
  getCulturalContext(text: string, dialect: string): Promise<string[]>;
}

export interface DialectSupport {
  supportedDialects: string[];
  detectDialect(text: string): Promise<string>;
  getDialectInfo(dialect: string): DialectInfo;
}

export interface DialectInfo {
  name: string;
  culture: string;
  region?: string;
  description?: string;
}

export interface ModelProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  getTranslationModel(): TranslationModel;
  getDialectSupport(): DialectSupport;
}
