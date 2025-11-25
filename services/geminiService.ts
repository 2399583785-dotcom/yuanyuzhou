import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { AspectRatio, ChatMessage } from "../types";

// Utility to convert file to base64
export const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const getApiKey = (): string => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY 环境变量未设置。");
    }
    return apiKey;
};

// Emoji Generation (Image Editing)
export const generateEmoji = async (
    imageData: { inlineData: { data: string; mimeType: string; } }, 
    prompt: string,
    similarity: 'low' | 'medium' | 'high'
) => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });

    let similarityPrompt = '';
    switch (similarity) {
        case 'low':
            similarityPrompt = '这个表情包应该大致受到图片中人物的启发，但请随意发挥创意和风格化。';
            break;
        case 'high':
            similarityPrompt = '请忠实地捕捉面部特征和表情，创造一个与图中人物高度相似的表情包。';
            break;
        case 'medium':
        default:
            similarityPrompt = '请保持与原人物中等程度的相似度。';
            break;
    }

    const fullPrompt = `将图中的人物变成具有以下风格的表情包：${prompt}。${similarityPrompt}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                imageData,
                { text: fullPrompt },
            ],
        },
    });

    const results: string[] = [];
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                results.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
            }
        }
    }
    return results;
};

// Image Generation
export const generateImage = async (prompt: string, aspectRatio: AspectRatio) => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
        },
    });
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
};

// Video Generation
export const generateVideo = async (image: File, prompt: string, aspectRatio: "16:9" | "9:16") => {
    // A new instance must be created right before the call to use the latest key.
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToGenerativePart(image);
    
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        image: {
            imageBytes: imagePart.inlineData.data,
            mimeType: imagePart.inlineData.mimeType,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio,
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (downloadLink) {
        const response = await fetch(`${downloadLink}&key=${getApiKey()}`);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }
    throw new Error("视频生成失败或未返回链接。");
};


// Pro Thinker
export const askPro = async (prompt: string) => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            thinkingConfig: { thinkingBudget: 32768 }
        }
    });
    return response.text;
};

// Chat
let chatInstance: Chat | null = null;
let lastModelUsed: string | null = null;

export const sendMessage = async (message: string, model: string, useGrounding: boolean): Promise<GenerateContentResponse> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });

    if(useGrounding) {
        // Grounding doesn't support chat history, so we make a one-off call
        const response = await ai.models.generateContent({
            model: model,
            contents: message,
            config: {
                tools: [{googleSearch: {}}]
            }
        });
        return response;
    }

    // For regular chat, manage a persistent chat instance
    if (!chatInstance || lastModelUsed !== model) {
        chatInstance = ai.chats.create({ model });
        lastModelUsed = model;
    }
    
    const response = await chatInstance.sendMessage({ message });
    return response;
};


// Image Inspector
export const analyzeImage = async (image: File, prompt: string) => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const imagePart = await fileToGenerativePart(image);
    const textPart = {
        text: prompt || "请详细描述这张图片。"
    };
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
    });
    return response.text;
};