import { GoogleGenAI } from "@google/genai";
import { StoryParams, Length } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStoryStream = async (params: StoryParams) => {
  const model = 'gemini-3-flash-preview';
  
  // Approximate word counts based on length
  let wordCountHint = "around 300 words";
  if (params.length === Length.Medium) wordCountHint = "around 800 words";
  if (params.length === Length.Long) wordCountHint = "around 1500 words";

  const promptText = `
    Write a creative and engaging story based on the following specifications:
    
    Title: "${params.title}"
    Genre: ${params.genre}
    Target Length: ${params.length} (${wordCountHint})
    Language: ${params.language}
    
    ${params.prompt ? `Additional Plot/Idea: ${params.prompt}` : ''}

    Instructions:
    1. The story must have a clear beginning, middle, and end.
    2. Use simple, readable, and evocative language suitable for the genre.
    3. Ensure the story is unique and original.
    4. If the language is Urdu, please write in proper Urdu script.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model,
      contents: promptText,
      config: {
        systemInstruction: "You are a world-class creative writer and storyteller. You excel at adapting to different genres and languages.",
        temperature: 0.8, // Slightly higher creativity
      }
    });
    return responseStream;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};