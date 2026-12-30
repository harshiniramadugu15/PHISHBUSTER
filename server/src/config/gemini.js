import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

let client = null;

/**
 * Returns the singleton GoogleGenAI client if GEMINI_API_KEY is configured.
 * Returns null otherwise so the server can start cleanly before keys are added.
 */
export function getGeminiClient() {
  if (!env.isGeminiConfigured) {
    return null;
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }

  return client;
}

export const GEMINI_MODEL = env.GEMINI_MODEL;
