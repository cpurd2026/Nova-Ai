
import { GoogleGenAI, Type, Modality } from "@google/genai";

export class GeminiService {
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  private async handleError(e: any): Promise<never> {
    console.error("Gemini API Error:", e);
    const errorStr = JSON.stringify(e);
    if (errorStr.includes("NOT_FOUND") && window.aistudio) {
      await window.aistudio.openSelectKey();
    }
    throw e;
  }

  // --- TEXT & CHAT ---
  async *chatStream(prompt: string, useThinking: boolean, useGrounding: boolean) {
    const ai = this.getAI();
    const config: any = {
      tools: useGrounding ? [{ googleSearch: {} }] : [],
    };

    if (useThinking) {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }

    try {
      const response = await ai.models.generateContentStream({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config
      });

      for await (const chunk of response) {
        const sources = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks
          ?.map((c: any) => ({
            title: c.web?.title || 'Source',
            uri: c.web?.uri || '#'
          }))
          .filter((s: any) => s.uri !== '#');

        yield {
          text: chunk.text,
          sources: sources
        };
      }
    } catch (e) {
      await this.handleError(e);
    }
  }

  async getMapsInfo(query: string) {
    const ai = this.getAI();
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
            }
          }
        }
      });
      return {
        text: response.text,
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((c: any) => ({
          title: c.maps?.title || 'Map Location',
          uri: c.maps?.uri || '#'
        }))
      };
    } catch (e) {
      return await this.handleError(e);
    }
  }

  // --- CREATION ---
  async generateImage(prompt: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "1:1" } },
    });
    const data = response.candidates?.[0]?.content?.parts.find(p => p.inlineData)?.inlineData?.data;
    if (!data) throw new Error("No image generated");
    return `data:image/png;base64,${data}`;
  }

  async editImage(base64: string, prompt: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64, mimeType: 'image/png' } },
          { text: prompt }
        ]
      }
    });
    const data = response.candidates?.[0]?.content?.parts.find(p => p.inlineData)?.inlineData?.data;
    if (!data) throw new Error("Edit failed");
    return `data:image/png;base64,${data}`;
  }

  async generateVideo(prompt: string, startImage?: string): Promise<string> {
    const ai = this.getAI();
    const payload: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    };
    if (startImage) {
      payload.image = { imageBytes: startImage, mimeType: 'image/png' };
    }

    let operation = await ai.models.generateVideos(payload);
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation });
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
    return URL.createObjectURL(await res.blob());
  }

  async analyzeMedia(base64: string, mimeType: string, prompt: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ parts: [{ inlineData: { data: base64, mimeType } }, { text: prompt }] }]
    });
    return response.text;
  }

  // --- LIVE ---
  connectLive(callbacks: any) {
    const ai = this.getAI();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { 
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } 
        },
        systemInstruction: 'You are Nova, an advanced multimodal AI assistant. You can see through the camera and hear through the microphone. Be concise, helpful, and personable.',
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      }
    });
  }
}

export const geminiService = new GeminiService();
