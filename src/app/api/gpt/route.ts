import { NextResponse } from 'next/server';
import { OpenAI } from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    const completion = await client.chat.completions.create({
      model: "gpt-4-turbo-preview",
      stream: true,
      messages: [
        {
          role: "system",
          content: "You are a mathematics education expert helping teachers prepare their lessons."
        },
        {
          role: "user", 
          content: prompt
        }
      ]
    });

    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of completion) {
          const content = chunk.choices[0]?.delta?.content || '';
          controller.enqueue(content);
        }
        controller.close();
      },
    });

    return new Response(stream);

  } catch (error) {
    console.error('GPT API 오류:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}