import { useState, useEffect } from 'react';
import { Hexagon, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export default function AppIcon() {
  const [iconUrl, setIconUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateIcon = async () => {
      const cachedIcon = localStorage.getItem('wind_turbine_app_icon');
      if (cachedIcon) {
        setIconUrl(cachedIcon);
        setLoading(false);
        return;
      }

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              {
                text: 'A minimalist, modern app icon for a wind turbine monitoring application. Clean lines, vector style, dark blue and cyan colors, flat design, no text, dark background.',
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
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            base64EncodeString = part.inlineData.data;
            break;
          }
        }

        if (base64EncodeString) {
          const url = `data:image/jpeg;base64,${base64EncodeString}`;
          localStorage.setItem('wind_turbine_app_icon', url);
          setIconUrl(url);
        }
      } catch (error) {
        console.error('Failed to generate icon:', error);
      } finally {
        setLoading(false);
      }
    };

    generateIcon();
  }, []);

  if (loading) {
    return <Loader2 className="text-white relative z-10 animate-spin" size={22} />;
  }

  if (iconUrl) {
    return <img src={iconUrl} alt="App Icon" className="w-full h-full object-cover rounded-xl relative z-10" referrerPolicy="no-referrer" />;
  }

  return <Hexagon className="text-white relative z-10" size={22} />;
}
