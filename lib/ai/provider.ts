import { ModelProvider } from './models/interface';
import { GeminiProvider } from './models/gemini';
import { CustomModelProvider } from './models/custom';

let currentProvider: ModelProvider | null = null;

export async function getModelProvider(): Promise<ModelProvider> {
  if (currentProvider) {
    return currentProvider;
  }

  // Check if custom model is enabled and available
  const customModelUrl = process.env.CUSTOM_MODEL_API_URL;
  if (customModelUrl) {
    const customProvider = new CustomModelProvider(customModelUrl);
    if (await customProvider.isAvailable()) {
      currentProvider = customProvider;
      return currentProvider;
    }
  }

  // Default to Gemini
  const geminiProvider = new GeminiProvider();
  if (await geminiProvider.isAvailable()) {
    currentProvider = geminiProvider;
    return currentProvider;
  }

  throw new Error('No AI model provider available');
}

export function setModelProvider(provider: ModelProvider) {
  currentProvider = provider;
}
