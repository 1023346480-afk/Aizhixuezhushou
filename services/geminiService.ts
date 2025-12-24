
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Question, QuestionType, Difficulty, GradingResult } from "../types";

const API_KEY = process.env.API_KEY || '';

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

/**
 * Generate questions based on knowledge points
 */
export async function generateQuestionsFromKnowledge(
  knowledgePoint: string,
  count: number,
  type: QuestionType,
  difficulty: Difficulty,
  needsImage: boolean
): Promise<Question[]> {
  const ai = getGeminiClient();
  const prompt = `你是一个资深特级教师。请根据以下知识点生成${count}道${difficulty}难度的${type}。
  知识点: ${knowledgePoint}
  
  要求：
  1. 题目逻辑严密，符合教学大纲。
  2. 如果是选择题，提供4个选项。
  3. 如果是判断题，答案为"正确"或"错误"。
  4. 每道题都要有详细的解析。
  5. 必须返回纯JSON格式，不得包含Markdown代码块或其他文字。`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            answer: { type: Type.STRING },
            analysis: { type: Type.STRING },
          },
          required: ["content", "answer", "analysis"]
        }
      }
    }
  });

  const rawQuestions = JSON.parse(response.text);
  const questions: Question[] = [];

  for (let i = 0; i < rawQuestions.length; i++) {
    const q = rawQuestions[i];
    let imageUrl = '';
    
    if (needsImage) {
      try {
        imageUrl = await generateImageForQuestion(q.content);
      } catch (e) {
        console.error("Image generation failed", e);
      }
    }

    questions.push({
      id: Math.random().toString(36).substr(2, 9),
      type,
      difficulty,
      content: q.content,
      options: q.options,
      answer: q.answer,
      analysis: q.analysis,
      imageUrl: imageUrl || undefined
    });
  }

  return questions;
}

/**
 * Generate derivative questions from an existing question
 */
export async function generateDerivativeQuestions(baseQuestion: string, count: number = 3): Promise<Question[]> {
  const ai = getGeminiClient();
  const prompt = `分析以下题目所属的知识点，并基于相同知识点衍生出${count}道新的题目。新题目的题型和难度可以稍有变化，但核心知识点必须一致。
  
  原题: ${baseQuestion}
  
  要求：
  1. 每道新题都要有题型、难度、内容、选项（如果是选择题）、答案和解析。
  2. 必须返回纯JSON格式。`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            content: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            answer: { type: Type.STRING },
            analysis: { type: Type.STRING },
          },
          required: ["type", "difficulty", "content", "answer", "analysis"]
        }
      }
    }
  });

  const rawData = JSON.parse(response.text);
  return rawData.map((d: any) => ({
    id: Math.random().toString(36).substr(2, 9),
    type: d.type as QuestionType,
    difficulty: d.difficulty as Difficulty,
    content: d.content,
    options: d.options,
    answer: d.answer,
    analysis: d.analysis
  }));
}

/**
 * Grade homework from image
 */
export async function gradeHomeworkImage(base64Image: string): Promise<GradingResult> {
  const ai = getGeminiClient();
  const prompt = `你是一个智能作业批改机器人。请识别图片中的题目以及学生的回答。
  
  要求：
  1. 批改每一道题目，指出是否正确。
  2. 给出正确答案和批改建议。
  3. 计算总分（假设每题10分）和正确率。
  4. 给出整体的学习反馈建议。
  5. 必须返回纯JSON格式。`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { text: prompt },
      { inlineData: { mimeType: 'image/jpeg', data: base64Image } }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          totalQuestions: { type: Type.NUMBER },
          correctCount: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
          details: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionIndex: { type: Type.NUMBER },
                studentAnswer: { type: Type.STRING },
                isCorrect: { type: Type.BOOLEAN },
                correctAnswer: { type: Type.STRING },
                correctionHint: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text);
}

/**
 * Internal helper to generate image for a question
 */
async function generateImageForQuestion(questionContent: string): Promise<string> {
  const ai = getGeminiClient();
  const prompt = `为以下学术题目生成一张合适的插图素材。插图应该是简洁、清晰的示意图或教学插图，能帮助理解题目，禁止出现任何令人反感的元素。插图中的文字必须使用简体中文。
  题目内容: ${questionContent}`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  return '';
}
