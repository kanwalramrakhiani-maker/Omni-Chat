import { GoogleGenAI, Modality } from "@google/genai";

// Initialize Gemini API
// process.env.GEMINI_API_KEY is injected by AI Studio
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY as string 
});

export const CHAT_MODEL = "gemini-3-flash-preview";
export const IMAGE_MODEL = "gemini-2.5-flash-image";

export async function generateChatResponse(
  message: string, 
  history: { role: string; parts: string }[] = [],
  onChunk?: (text: string) => void
) {
  try {
    const chat = ai.chats.create({
      model: CHAT_MODEL,
      config: {
        systemInstruction: "You are OmniChat AI, an advanced assistant. You have access to real-time information via web search. Be helpful, concise, and professional. If the user asks for an image, you can explain that you can generate it.",
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true }
      },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.parts }] }))
    });

    const result = await chat.sendMessageStream({ message });
    let fullText = "";

    for await (const chunk of result) {
      const textChunk = chunk.text;
      if (textChunk) {
        fullText += textChunk;
        if (onChunk) onChunk(textChunk);
      }
    }

    return fullText;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
}

export async function generateImage(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64Data = part.inlineData.data;
        return `data:image/png;base64,${base64Data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Gemini Image Error:", error);
    throw error;
  }
}
