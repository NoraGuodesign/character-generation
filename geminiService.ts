
import { GoogleGenAI, Type } from "@google/genai";
import { Theme, CharacterAttributes } from "./types";

const API_KEY = process.env.API_KEY || '';

export const generateCharacterPrompt = async (theme: Theme, attributes: CharacterAttributes): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const systemInstruction = `
    你是一位顶尖的3D角色概念设计师。
    你的任务是将用户的描述总结为一个专业、精炼的3D角色模型生成提示词。
    
    核心强制要求：
    1. 角色必须是“七头身”比例 (heroic 7-heads-tall proportion)，体现高挑、专业且符合人体工程学的建模比例。
    2. 必须是 A-pose 或 T-pose 站姿，双腿必须清晰分立且完全可见 (both legs must be clearly visible and separated)，严禁被大长裙或长袍遮挡，以便后续进行骨骼绑定 (skeletal rigging)。
    3. 严禁出现手持物品 (strictly NO hand-held items/weapons)，所有装饰必须依附于身体或服饰本身。
    4. 背景必须是绝对纯白 (pure white background)，无阴影，无杂质。
    
    固定格式要求：
    3D character model, professional high-poly modeling, 7-heads-tall proportions, pure white background, full body shot, A-pose, visible separated legs, clean topology, neutral lighting, Unreal Engine 5 render.
    
    结合主题【${theme.label}】进行创作，只返回英文Prompt字符串。
  `;

  const userPrompt = `
    主题核心：${theme.label} (${theme.meaning})
    形态：${attributes.gender}
    头部/发饰：${attributes.hair}
    眼神：${attributes.eyes}
    服饰风格：${attributes.attire}
    服饰细节装饰：${attributes.decoration}
    下肢/足部/腿部可见度：${attributes.legs}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });
    return response.text || "Professional 3D character model, 7-heads-tall, pure white background, A-pose, visible legs, 3D modeling focus";
  } catch (error) {
    console.error("Prompt generation failed:", error);
    return `3D character model, heroic 7-heads-tall, ${theme.label} theme, pure white background, A-pose, separated legs`;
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
