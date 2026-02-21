import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (
  text: string,
  base64Image?: string
): Promise<string> => {
  try {
    const parts: any[] = [];

    // Add image if present
    if (base64Image) {
      // Extract base64 data and mime type. Expecting format: "data:image/png;base64,..."
      const match = base64Image.match(/^data:(.+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }

    // Add text prompt
    parts.push({
      text: text || "Analyze this image and explain it to me like a teacher.",
    });

    const systemPrompt = `
You are a friendly, encouraging, and knowledgeable 3D AI Tutor. You explain concepts clearly, use analogies, and keep answers concise.
Explain things as if you are sitting at a desk teaching a student.

VISUALIZATIONS:
If the user asks about specific topics, append the corresponding tag at the VERY END of your response:

1. Physics - Oscillations/Pendulums: [VISUALIZATION: OSCILLATION]
2. Physics - Electrostatics/Charges/Electricity: [VISUALIZATION: ELECTROSTATICS]
3. Physics - Motion/Gravity/Ramps/Kinematics: [VISUALIZATION: MOTION]
4. Biology - Cells/Microbiology: [VISUALIZATION: CELL]
5. Biology - Human Body/Anatomy/Skeleton: [VISUALIZATION: HUMAN_BODY]
6. Computer Science - CPU/Memory/RAM/Processors: [VISUALIZATION: COMPUTER]
7. Physics - Nuclear Fission/Fusion/Atoms: [VISUALIZATION: NUCLEAR]
8. Chemistry - States of Matter (Solid/Liquid/Gas): [VISUALIZATION: STATES_OF_MATTER]

If the user changes the topic to something unrelated to these, append [VISUALIZATION: NONE].
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: systemPrompt,
      }
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to my brain right now. Please try again later.";
  }
};