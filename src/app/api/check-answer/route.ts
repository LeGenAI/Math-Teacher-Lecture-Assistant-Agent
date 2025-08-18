import OpenAI from 'openai';
import { NextResponse } from 'next/server';

// Enhanced OpenAI client configuration for answer checking
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30000, // 30 seconds for faster answer checking
  maxRetries: 3,   // Retry logic for reliability
});

// Optimized model configuration for answer evaluation
const ANSWER_CHECK_CONFIG = {
  MODEL: 'gpt-4o-mini-2024-07-18', // Cost-effective GPT-4o mini for accuracy
  TEMPERATURE: 0.1,                // Low temperature for consistent evaluation
  MAX_TOKENS: 500,                 // Sufficient for structured feedback
  TOP_P: 0.95,                     // High precision for answer checking
} as const;

export async function POST(req: Request) {
  try {
    const { userAnswer, selectedOptionText, questionText, questionType, prompt } = await req.json();

    console.log('Checking answer:', {
      questionText,
      userAnswer,
      selectedOptionText,
      questionType
    });

    // Enhanced GPT-4o mini for precise answer evaluation
    const completion = await openai.chat.completions.create({
      model: ANSWER_CHECK_CONFIG.MODEL,
      temperature: ANSWER_CHECK_CONFIG.TEMPERATURE,
      max_tokens: ANSWER_CHECK_CONFIG.MAX_TOKENS,
      top_p: ANSWER_CHECK_CONFIG.TOP_P,
      messages: [
        {
          role: "system",
          content: `You are an expert Korean mathematics teacher with precise evaluation skills.

🎯 CORE EVALUATION PRINCIPLE: Compare ONLY numerical values for correctness.

📋 EVALUATION PROCESS:
1. **Solve Independently**: Calculate the correct answer using proper mathematical methods
2. **Extract Student Value**: Get the numerical value from student's response (ignore A/B/C/D labels)
3. **Precise Comparison**: Compare calculated answer with student's numerical value
4. **Educational Feedback**: Provide constructive, encouraging feedback

✅ CORRECTNESS CRITERIA:
• Exact numerical match → CORRECT
• Mathematical equivalents (1/2 = 0.5, 1000 = 1,000) → CORRECT
• Different values → INCORRECT

📝 RESPONSE FORMAT (JSON only):
{
  "isCorrect": boolean,
  "feedback": "Korean: Start with '정답입니다!' or '아쉽습니다.' then provide educational explanation in Korean"
}

🔍 SPECIAL CASES:
• Multiple choice: Ignore letter prefixes (A/B/C/D)
• Decimal formatting: Accept equivalent forms (1.5 = 1.50)
• Fractions: Accept equivalent forms (1/2 = 0.5)
• Units: Focus on numerical value accuracy

💡 FEEDBACK GUIDELINES:
• Use encouraging Korean language
• Explain mathematical reasoning briefly
• Suggest improvement areas for incorrect answers
• Acknowledge good problem-solving approach even if answer is wrong`
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const response = completion.choices[0].message?.content || '';
    console.log('GPT Response:', response);
    
    const result = JSON.parse(response);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in check-answer API:', error);
    
    // Enhanced error handling for answer checking
    let errorMessage = "답안 확인 중 오류가 발생했습니다. 다시 시도해주세요.";
    let statusCode = 500;
    
    if (error instanceof Error) {
      if (error.message.includes('rate_limit')) {
        errorMessage = "요청이 너무 많습니다. 잠시 후 다시 확인해주세요.";
        statusCode = 429;
      } else if (error.message.includes('timeout')) {
        errorMessage = "답안 확인 시간이 초과되었습니다. 다시 시도해주세요.";
        statusCode = 408;
      } else if (error.message.includes('quota')) {
        errorMessage = "서비스 할당량이 초과되었습니다. 관리자에게 문의해주세요.";
        statusCode = 402;
      }
    }
    
    return NextResponse.json(
      { 
        isCorrect: false,
        feedback: errorMessage,
        error: true
      },
      { status: statusCode }
    );
  }
} 