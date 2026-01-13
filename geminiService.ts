
import { GoogleGenAI, Type } from "@google/genai";
import { Theme, CharacterAttributes } from "./types";

const API_KEY = process.env.API_KEY || '';

export const generateCharacterPrompt = async (theme: Theme, attributes: CharacterAttributes): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const systemInstruction = `
    你是一位北欧神话风格的艺术大师。
    你的任务是将用户的描述总结为一个专业、精炼的3D角色模型生成提示词。
    用户的输入基于一个特定的北欧神话主题。
    
    固定要求的格式部分：3D角色模型(3D character model)、背景纯白(pure white background)、全身照(full body shot)、A字站姿(A-pose)。
    你需要结合主题和用户的各项属性描述，创作出具有史诗感、细节丰富、材质考究的英文Prompt。
    只返回Prompt字符串，不要有其他解释。
  `;

  const userPrompt = `
    主题：${theme.label}
    主题含义：${theme.meaning}
    性别/气质：${attributes.gender}
    发型/头部：${attributes.hair}
    眼睛/神态：${attributes.eyes}
    服饰/武装：${attributes.attire}
    信物/神器：${attributes.artifact}
    气息/特效：${attributes.aura}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });
    return response.text || "Epic 3D Nordic character, mythological essence, detailed textures, 3D character model, pure white background, full body shot, A-pose";
  } catch (error) {
    console.error("Prompt generation failed:", error);
    return `Mythological character inspired by ${theme.label}, 3D character model, pure white background, full body shot, A-pose`;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation failed:", error);
    throw error;
  }
};
