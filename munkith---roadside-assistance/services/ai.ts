import { GoogleGenAI, Type } from "@google/genai";
import { ServiceType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const diagnoseIssue = async (description: string): Promise<{ suggestedService: ServiceType, reasoning: string }> => {
  try {
    const prompt = `
      User description of car problem: "${description}".
      
      Available Services:
      - TOWING (Severe damage, engine failure, accident)
      - BATTERY (Clicking sound, no lights, wont start)
      - TIRE (Flat tire, blowout)
      - FUEL (Out of gas)
      - LOCKOUT (Keys locked inside)
      - OTHER (Unknown)

      Task: Analyze the problem and map it to exactly one ServiceType. Provide a very short reasoning in Arabic.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedService: {
              type: Type.STRING,
              enum: Object.keys(ServiceType),
              description: "The enum key of the service type"
            },
            reasoning: {
              type: Type.STRING,
              description: "Short explanation in Arabic for the user"
            }
          },
          required: ["suggestedService", "reasoning"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const result = JSON.parse(text);
    
    // Map string key back to Enum value
    const serviceKey = result.suggestedService as keyof typeof ServiceType;
    
    return {
      suggestedService: ServiceType[serviceKey] || ServiceType.OTHER,
      reasoning: result.reasoning
    };

  } catch (error) {
    console.error("AI Diagnosis Error:", error);
    return {
      suggestedService: ServiceType.OTHER,
      reasoning: "لم نتمكن من تحديد المشكلة بدقة، يرجى اختيار الخدمة يدوياً."
    };
  }
};