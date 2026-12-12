import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

for (const model of ["gemini-3.5-flash-lite", "gemini-3.6-flash"]) {
  try {
    const interaction = await ai.interactions.create({
      model,
      input: "Explain how AI works in a few words",
    });
    console.log(`Model: ${model}\nBalasan: ${interaction.output_text}`);
    break;
  } catch (e) {
    console.log(`Gagal (${model}):`, e.message);
  }
}