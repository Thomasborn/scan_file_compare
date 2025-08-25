// Gemini API Configuration
// Set your API key here - in production, use environment variables
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyAEM47XlNeV2SppzGqaxQj9O_ARLZz4ZLE';

export const GEMINI_CONFIG = {
  apiKey: GEMINI_API_KEY,
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.1,
    topP: 0.8,
    maxOutputTokens: 4096,
  },
};