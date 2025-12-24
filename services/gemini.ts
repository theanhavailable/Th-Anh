
import { GoogleGenAI, Type } from "@google/genai";
import { ComparisonResult, AppMode, InputData } from "../types";

export const analyzeInput = async (
  mode: AppMode,
  input1: InputData,
  input2: InputData
): Promise<ComparisonResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const cleanBase64 = (base64: string) => base64.replace(/^data:image\/\w+;base64,/, "");

  let prompt = "";
  const parts: any[] = [];

  if (mode === 'comparison') {
    prompt = `
      Nhiệm vụ: So sánh nội dung tiếng Anh trong hai nguồn dữ liệu.
      - Nguồn 1 (Kịch bản gốc): Đây là kịch bản chuẩn, nội dung hoàn toàn đúng.
      - Nguồn 2 (Phụ đề tự động): Đây là sub được tạo tự động, có thể sai chính tả, thiếu từ hoặc sai dấu câu.
      
      Yêu cầu:
      1. Trích xuất văn bản (nếu là hình ảnh) hoặc sử dụng văn bản trực tiếp.
      2. So sánh Nguồn 2 với Nguồn 1.
      3. Tập trung vào: lỗi chính tả, thiếu từ, và dấu chấm/phẩy ở các con số cụ thể.
      4. Giải thích bằng tiếng Việt lý do tại sao Nguồn 2 sai so với Nguồn 1.
    `;
  } else {
    prompt = `
      Nhiệm vụ: Kiểm tra ngữ pháp và chính tả cho đoạn văn bản tiếng Anh sau đây.
      Yêu cầu:
      1. Trích xuất văn bản (nếu là hình ảnh) hoặc sử dụng văn bản trực tiếp.
      2. Phân tích các lỗi ngữ pháp, chính tả, dấu câu (đặc biệt là dấu chấm/phẩy ở con số).
      3. Gợi ý cách sửa chính xác nhất.
      4. Giải thích chi tiết lỗi và quy tắc ngữ pháp bằng tiếng Việt.
    `;
  }

  // Build input parts
  parts.push({ text: prompt });

  // Input 1
  if (input1.type === 'image' && input1.content) {
    parts.push({
      inlineData: { mimeType: "image/jpeg", data: cleanBase64(input1.content) }
    });
  } else if (input1.type === 'text' && input1.content) {
    parts.push({ text: `Nguồn 1 (Text): ${input1.content}` });
  }

  // Input 2 (Only for comparison)
  if (mode === 'comparison') {
    if (input2.type === 'image' && input2.content) {
      parts.push({
        inlineData: { mimeType: "image/jpeg", data: cleanBase64(input2.content) }
      });
    } else if (input2.type === 'text' && input2.content) {
      parts.push({ text: `Nguồn 2 (Text): ${input2.content}` });
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalLine: { type: Type.STRING, description: "Dòng gốc hoặc dòng có lỗi" },
              subLine: { type: Type.STRING, description: "Dòng trong phụ đề (chỉ dùng cho mode comparison)" },
              errorFound: { type: Type.STRING, description: "Lỗi phát hiện" },
              suggestedFix: { type: Type.STRING, description: "Cách sửa gợi ý" },
              grammarExplanation: { type: Type.STRING, description: "Giải thích chi tiết bằng tiếng Việt" },
            },
            required: ["originalLine", "errorFound", "suggestedFix", "grammarExplanation"],
          },
        },
      },
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Không thể phân tích dữ liệu. Vui lòng thử lại.");
  }
};
