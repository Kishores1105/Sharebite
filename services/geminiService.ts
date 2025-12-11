import { GoogleGenAI, Type } from "@google/genai";
import { DonationItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using the Flash model for speed in UI interactions
const MODEL_ID = "gemini-2.5-flash";

export const generateLogisticsPlan = async (donations: DonationItem[]) => {
  const prompt = `
    Analyze these available food donations and suggest an optimal distribution strategy.
    Focus on prioritizing perishable items and matching them with hypothetical needs of homeless shelters.
    Provide a concise summary of the impact (e.g., meals provided).
    
    Donations: ${JSON.stringify(donations.map(d => ({ item: d.items, type: d.type, weight: d.weightKg })))}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction: "You are an expert logistics coordinator for a food rescue non-profit. Keep answers short, inspiring, and tactical.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Logistics Error:", error);
    return "Unable to generate logistics plan at this time.";
  }
};

export const identifyFoodRisks = async (foodDescription: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `Identify potential allergens, storage requirements, and estimated nutritional content per serving for: ${foodDescription}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            allergens: { type: Type.ARRAY, items: { type: Type.STRING } },
            storageAdvice: { type: Type.STRING },
            shelfLifeHours: { type: Type.NUMBER },
            nutrition: {
              type: Type.OBJECT,
              properties: {
                calories: { type: Type.NUMBER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fat: { type: Type.STRING }
              }
            }
          }
        }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};
