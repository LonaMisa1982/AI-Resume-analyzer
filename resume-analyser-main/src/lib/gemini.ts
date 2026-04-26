import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK
// Note: import.meta.env.VITE_GEMINI_API_KEY is used for client-side
export const ai = new GoogleGenAI({ 
  apiKey: import.meta.env.VITE_GEMINI_API_KEY || "" 
});

export const MODELS = {
  FLASH: "gemini-3-flash-preview",
  PRO: "gemini-3.1-pro-preview",
  EMBEDDING: "gemini-embedding-2-preview",
};
