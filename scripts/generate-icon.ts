import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

async function generateIcon() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: 'A minimalist, modern app icon for a wind turbine monitoring application. Clean lines, vector style, dark blue and cyan colors, flat design, no text, transparent background if possible or dark background.',
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          }
        },
    });

    let base64EncodeString = '';
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        base64EncodeString = part.inlineData.data;
        break;
      }
    }
    
    if (!base64EncodeString) {
      throw new Error('No image generated');
    }
    const buffer = Buffer.from(base64EncodeString, 'base64');
    
    const publicDir = path.resolve(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }
    
    fs.writeFileSync(path.join(publicDir, 'wind-turbine-icon.jpeg'), buffer);
    console.log('Icon generated successfully!');
  } catch (error) {
    console.error('Error generating icon:', error);
    process.exit(1);
  }
}

generateIcon();
