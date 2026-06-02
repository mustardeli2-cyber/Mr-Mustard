import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface ModerationResult {
  status: "approved" | "rejected";
  reason?: string;
}

export async function moderateImage(base64Image: string): Promise<ModerationResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            text: `Analyze this image for a premium men's grooming brand (Mr Mustard). 
            Guidelines:
            - Content must NOT be sexually suggestive.
            - Topless men are ACCEPTABLE (e.g., showing grooming results, at the gym, or hiking).
            - No nudity or explicit content.
            - Ensure it aligns with a high-end "modern gentleman" lifestyle.
            
            Return a JSON object with 'status' ('approved' or 'rejected') and 'reason' (string, explaining why if rejected).`
          },
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: "image/jpeg"
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["approved", "rejected"] },
            reason: { type: Type.STRING }
          },
          required: ["status"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as ModerationResult;
  } catch (error) {
    console.error("Moderation error:", error);
    // Default to pending or rejected for safety if AI fails
    return { status: "rejected", reason: "AI Moderation service unavailable." };
  }
}
