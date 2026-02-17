import { TranslationModel, DialectSupport, DialectInfo } from './interface';
import { TranslationResult } from '@/types';
import { 
  translateDialect as geminiTranslate, 
  transcribeAudio as geminiTranscribe 
} from '@/lib/gemini';
import { prisma } from '@/lib/prisma';

export class GeminiTranslationModel implements TranslationModel {
  async translate(text: string, dialect: string, culturalContext?: string[]): Promise<TranslationResult> {
    // Enhance with cultural knowledge if provided
    let enhancedPrompt = text;
    if (culturalContext && culturalContext.length > 0) {
      enhancedPrompt = `${text}\n\nCultural Context: ${culturalContext.join(', ')}`;
    }
    
    return await geminiTranslate(enhancedPrompt, dialect);
  }

  async transcribe(audio: Buffer, dialect?: string): Promise<{text: string, dialect: string}> {
    // Convert buffer to base64
    const base64Audio = audio.toString('base64');
    const mimeType = 'audio/webm'; // Default, should be passed as parameter
    
    return await geminiTranscribe(base64Audio, mimeType);
  }

  async getCulturalContext(text: string, dialect: string): Promise<string[]> {
    // Query cultural knowledge database
    try {
      const knowledge = await prisma.culturalKnowledge.findMany({
        where: {
          OR: [
            { dialect: { contains: dialect, mode: 'insensitive' } },
            { culture: { contains: dialect, mode: 'insensitive' } },
          ],
          verified: true,
        },
        take: 5,
      });

      return knowledge.map(k => k.description);
    } catch (error) {
      console.error('Error fetching cultural context:', error);
      return [];
    }
  }
}

export class GeminiDialectSupport implements DialectSupport {
  supportedDialects = [
    'Jamaican Patois',
    'Haitian Creole',
    'Trinidadian Creole',
    'Nigerian Pidgin',
    'Louisiana Creole',
  ];

  async detectDialect(text: string): Promise<string> {
    // Use Gemini to detect dialect
    // For now, return a default
    return 'Jamaican Patois';
  }

  getDialectInfo(dialect: string): DialectInfo {
    const infoMap: Record<string, DialectInfo> = {
      'Jamaican Patois': {
        name: 'Jamaican Patois',
        culture: 'Jamaican',
        region: 'Jamaica',
        description: 'A creole language spoken in Jamaica',
      },
      'Haitian Creole': {
        name: 'Haitian Creole',
        culture: 'Haitian',
        region: 'Haiti',
        description: 'A French-based creole language',
      },
      'Trinidadian Creole': {
        name: 'Trinidadian Creole',
        culture: 'Trinidadian',
        region: 'Trinidad and Tobago',
        description: 'English-based creole spoken in Trinidad and Tobago',
      },
      'Nigerian Pidgin': {
        name: 'Nigerian Pidgin',
        culture: 'Nigerian',
        region: 'Nigeria',
        description: 'English-based pidgin spoken in Nigeria',
      },
      'Louisiana Creole': {
        name: 'Louisiana Creole',
        culture: 'Louisianan',
        region: 'Louisiana, USA',
        description: 'French-based creole language',
      },
    };

    return infoMap[dialect] || {
      name: dialect,
      culture: 'Unknown',
      description: 'Dialect information not available',
    };
  }
}

export class GeminiProvider implements ModelProvider {
  name = 'Gemini';

  async isAvailable(): Promise<boolean> {
    return !!process.env.GEMINI_API_KEY;
  }

  getTranslationModel(): TranslationModel {
    return new GeminiTranslationModel();
  }

  getDialectSupport(): DialectSupport {
    return new GeminiDialectSupport();
  }
}
