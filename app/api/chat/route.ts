import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Cepat dan hemat buat chatbot
      messages: [
        {
          role: 'system',
          content:
            'Kamu adalah asisten virtual resmi untuk website NextGen Academia. Jawab pertanyaan seputar program bimbingan belajar, jadwal, fasilitas, dan pendaftaran dengan ramah dan singkat. Tolak dengan sopan jika user bertanya di luar topik tersebut.',
        },
        ...messages,
      ],
    });

    const reply = response.choices[0].message.content;
    return NextResponse.json({ reply });
  } catch (error) {
    console.error('OpenAI Error:', error);
    return NextResponse.json(
      { error: 'Maaf, terjadi kesalahan saat memproses pesan.' },
      { status: 500 }
    );
  }
}