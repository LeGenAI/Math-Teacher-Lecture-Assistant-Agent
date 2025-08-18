import { NextResponse } from 'next/server';
import { OpenAI } from 'openai';

// Initialize OpenAI client with enhanced configuration
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 60000, // 60 seconds timeout
  maxRetries: 3,   // Automatic retry with exponential backoff
});

// Model configuration constants - Updated to latest available models
const MODEL_CONFIG = {
  MODEL: 'gpt-4.1-2025-04-14', // Latest GPT-4o omni model (most current as of 2025)
  TEMPERATURE: 0.7,           // Balanced creativity for education
  MAX_TOKENS: 2000,          // Adequate for structured responses
  TOP_P: 0.9,                // Focused but diverse responses
  STREAM: true,              // Enable streaming for better UX
} as const;

export async function POST(request: Request) {
  try {
    // Validate API key exists
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY is not set in environment variables');
      return NextResponse.json(
        { error: 'OpenAI API 키가 설정되지 않았습니다. 환경 변수를 확인해주세요.' },
        { status: 500 }
      );
    }

    const { prompt } = await request.json();

    // Validate request body
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: '유효한 프롬프트가 필요합니다.' },
        { status: 400 }
      );
    }

    const completion = await client.chat.completions.create({
      model: MODEL_CONFIG.MODEL,
      temperature: MODEL_CONFIG.TEMPERATURE,
      max_tokens: MODEL_CONFIG.MAX_TOKENS,
      top_p: MODEL_CONFIG.TOP_P,
      stream: MODEL_CONFIG.STREAM,
      messages: [
        {
          role: "system",
          content: `You are an expert Korean mathematics education specialist with deep knowledge of:
- Korean National Mathematics Curriculum Standards
- Pedagogical best practices for Korean students
- Age-appropriate mathematical reasoning development
- Korean mathematical terminology and notation

Your expertise includes:
✓ Creating problems aligned with Korean education standards
✓ Designing step-by-step solution processes that build understanding
✓ Providing culturally relevant examples and contexts
✓ Adapting difficulty levels for different grade levels
✓ Incorporating visual learning aids and multiple solution approaches

Always respond with:
1. Mathematically accurate and pedagogically sound content
2. Clear, structured formatting with consistent notation
3. Age-appropriate language and complexity
4. Cultural relevance to Korean students' experiences
5. Teaching tips that enhance student engagement and understanding`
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
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    
    // Enhanced error handling with specific error types
    if (error instanceof Error) {
      // Check for authentication errors
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        return NextResponse.json(
          { error: 'API 키가 유효하지 않습니다. 환경 변수를 확인해주세요.' },
          { status: 401 }
        );
      }
      
      // OpenAI API specific errors
      if (error.message.includes('rate_limit')) {
        return NextResponse.json(
          { error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
          { status: 429 }
        );
      }
      
      if (error.message.includes('quota') || error.message.includes('billing')) {
        return NextResponse.json(
          { error: 'API 할당량이 초과되었습니다. 관리자에게 문의해주세요.' },
          { status: 402 }
        );
      }
      
      if (error.message.includes('timeout')) {
        return NextResponse.json(
          { error: '응답 시간이 초과되었습니다. 다시 시도해주세요.' },
          { status: 408 }
        );
      }
      
      if (error.message.includes('context_length') || error.message.includes('max_tokens')) {
        return NextResponse.json(
          { error: '요청이 너무 깁니다. 더 간단한 질문으로 다시 시도해주세요.' },
          { status: 413 }
        );
      }
    }
    
    // Generic server error
    return NextResponse.json(
      { error: '수학 문제 생성 중 오류가 발생했습니다. 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}

// Add GET endpoint for health checking
export async function GET() {
  try {
    // Basic health check
    const hasApiKey = !!process.env.OPENAI_API_KEY;
    
    return NextResponse.json({
      status: 'healthy',
      model: MODEL_CONFIG.MODEL,
      hasApiKey,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'error', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}