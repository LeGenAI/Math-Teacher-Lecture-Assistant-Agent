import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { userAnswer, selectedOptionText, questionText, allOptions, questionType, prompt } = await req.json();

    console.log('Checking answer:', {
      questionText,
      userAnswer,
      selectedOptionText,
      questionType
    });

    // GPT를 통한 답안 평가
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful math teacher evaluating student answers. 

CRITICAL INSTRUCTION: You must ONLY compare the numerical values to determine correctness.
For example:
- If you calculate 1,000 as the answer and student selects "A) 1,000" → CORRECT (because 1,000 = 1,000)
- If you calculate 45 as the answer and student selects "C) 45" → CORRECT (because 45 = 45)
- If you calculate 56 as the answer and student selects "B) 50" → INCORRECT (because 56 ≠ 50)

Your evaluation process:
1. Solve the problem first and write down your calculated answer
2. Extract the numerical value from student's selected option (ignore A/B/C/D)
3. Compare these two numbers:
   - If they are exactly equal → mark as CORRECT
   - If they are different → mark as INCORRECT
4. Provide feedback explaining the comparison

For multiple choice questions:
- Student's answer format will be like "A) 1,000" or "B) 45"
- Strip away the letter prefix and only compare the numbers
- Treat "1,000" and "1000" as the same number
- Consider decimal and comma formatting (e.g., "1.5" = "1.50")

For short answer questions:
- Compare numerical values directly
- Consider valid mathematical equivalents (1/2 = 0.5)
- Check appropriate rounding if specified

Response format:
{
  "isCorrect": boolean (true if the numbers are exactly equal),
  "feedback": "Start with 'Correct!' or 'Incorrect.' then explain why"
}

Remember: The letter choice (A/B/C/D) is IRRELEVANT. Only compare the actual numbers.
If your calculated answer equals the number in student's choice, it MUST be marked correct.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.1,
    });

    const response = completion.choices[0].message?.content || '';
    console.log('GPT Response:', response);
    
    const result = JSON.parse(response);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in check-answer API:', error);
    return NextResponse.json(
      { 
        isCorrect: false,
        feedback: "An error occurred while checking your answer. Please try again." 
      },
      { status: 500 }
    );
  }
} 