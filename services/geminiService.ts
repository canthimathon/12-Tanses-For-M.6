
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionType } from "../types";

export const getExplanation = async (question: string, answer: string, tense: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user is learning English Tenses. 
      Tense: ${tense}
      Question: ${question}
      User Answer: ${answer}
      
      Explain why this answer is correct/incorrect and provide a brief grammar rule in a friendly, encouraging way. Max 3 sentences.`,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });
    return response.text || "I'm having trouble explaining right now, but keep going!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep practicing to master this tense!";
  }
};

export const generateQuestionsForTense = async (tenseName: string): Promise<any[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate 20 English grammar quiz questions for ${tenseName}. 
        Constraint: Use exactly 3 types: SINGLE_CHOICE, MULTIPLE_CHOICE, TRUE_FALSE.
        Format must be JSON array of objects with properties: prompt (string), type (string enum), options (array of strings), correctAnswers (array of indices), explanation (string).`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING },
                        type: { type: Type.STRING, description: 'One of SINGLE_CHOICE, MULTIPLE_CHOICE, TRUE_FALSE' },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctAnswers: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                        explanation: { type: Type.STRING }
                    },
                    required: ["prompt", "type", "options", "correctAnswers", "explanation"]
                }
            }
        }
    });
    try {
        return JSON.parse(response.text);
    } catch (e) {
        return [];
    }
}
