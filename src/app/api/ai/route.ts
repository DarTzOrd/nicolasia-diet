import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured in .env.local' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Você é um nutricionista especialista. O usuário está buscando informações nutricionais para o seguinte alimento ou produto: "${query}".
Retorne APENAS um objeto JSON válido, sem markdown, sem formatação, com os seguintes campos exatos, baseados na porção padrão que fizer mais sentido (ex: 100g para itens pesados ou 1 unidade para frutas).
Se for uma unidade de fruta, estime o peso médio.

Formato esperado:
{
  "name": "Nome do Alimento",
  "type": "weight" ou "unit",
  "servingSize": numero (ex: 100 se for gramas, ou 1 se for unidade),
  "calories": numero (kcal por porção),
  "protein": numero (g),
  "carbs": numero (g),
  "fat": numero (g)
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let text = response.text || '';
    
    // Cleanup any potential markdown from the model output
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const data = JSON.parse(text);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error with AI generation:', error);
    return NextResponse.json({ error: 'Failed to generate nutrition facts.', details: error.message }, { status: 500 });
  }
}
