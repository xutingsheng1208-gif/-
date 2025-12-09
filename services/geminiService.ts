import { GoogleGenAI } from "@google/genai";
import { ExtractionResult } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please set the API_KEY environment variable.");
  }
  return new GoogleGenAI({ apiKey });
};

export const extractContentInfo = async (rawText: string): Promise<ExtractionResult> => {
  const ai = getAiClient();
  
  // Use Google Search to try and find info if it's a link
  const systemInstruction = `
    You are an expert content analyzer for a social media resource library (like Xiaohongshu/Douyin).
    
    User Input: "${rawText}"
    
    Your Task:
    1. If the input contains a URL, use Google Search to find the title, context, and details of that page.
    2. Extract structured metadata.
    3. Return the result **STRICTLY** as a valid JSON string inside a JSON code block.
    
    JSON Structure required:
    {
      "title": "Clean Title in Chinese",
      "summary": "1 sentence summary",
      "content": "Full formatted body text with emojis/line breaks",
      "tags": ["tag1", "tag2"],
      "url": "Original URL",
      "authorName": "Author Name if found",
      "suggestedCategory": "Main Category",
      "suggestedSubCategory": "Sub Category",
      "mediaUrls": ["url1", "url2"] 
    }
    
    Note for mediaUrls: Try to find direct image/video links if the search tool reveals them. If not, leave empty.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: rawText,
      config: {
        systemInstruction: systemInstruction,
        // responseMimeType and responseSchema are NOT compatible with tools: [googleSearch]
        // So we rely on the prompt to output JSON.
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");

    // Manual JSON Parsing from Markdown code block
    // Matches ```json { ... } ``` or just { ... }
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr) as ExtractionResult;
    }
    
    // Fallback if parsing fails but text exists (unlikely with good prompt)
    console.warn("Could not parse JSON from AI response, returning raw text as content.");
    return {
      title: "解析结果",
      summary: "自动提取",
      content: text,
      tags: ["AI解析"],
      url: "",
      authorName: "",
      suggestedCategory: "其他",
      suggestedSubCategory: "通用",
      mediaUrls: []
    };

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    return {
      title: "新资源",
      summary: "无法提取",
      content: rawText,
      tags: ["未处理"],
      url: "",
      authorName: "",
      suggestedCategory: "其他",
      suggestedSubCategory: "通用",
      mediaUrls: []
    };
  }
};