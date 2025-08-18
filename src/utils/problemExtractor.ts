// 문제 추출 및 답안 파싱 유틸리티

export type QuestionType = 'multiple-choice' | 'short-answer' | 'essay';

export interface ExtractedProblem {
  questionText: string;
  correctAnswer: string;
  type: QuestionType;
  options?: string[];
  mainQuestion: string;
}

// 상수 분리
export const SYMBOL_TO_LETTER = {
  '①': 'A', '②': 'B', '③': 'C', '④': 'D'
} as const;

export const ANSWER_FORMATS = [
  { regex: /^[A-D]\)?/i, extract: (m: RegExpMatchArray) => m[0][0].toUpperCase() },
  { regex: /\(([A-D])\)/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() },
  { regex: /^([A-D])[.\s]/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() },
  { regex: /\b([A-D])\b/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() }
] as const;

/**
 * 문제에서 질문 텍스트 추출
 */
export const extractQuestionText = (problem: string): string => {
  let questionText = '';
  
  // Try structured format first
  const structuredMatch = problem.match(/\[Similar Problem\]([\s\S]*?)(?=\[Answer\]|$)/);
  
  if (structuredMatch) {
    questionText = structuredMatch[1]
      .replace(/Difficulty:.*\n/, '')
      .replace(/\*\*Question:\*\*\s*/, '')
      .replace(/\*\*Problem:\*\*\s*/, '')
      .trim();
  } else {
    // Try to extract from simple format
    const simpleMatch = problem.match(/\*\*Problem\*\*:([\s\S]*?)(?=\[|$)/);
    if (simpleMatch) {
      questionText = simpleMatch[1].trim();
    } else {
      // Fallback to taking everything before [Answer]
      questionText = problem.split('[Answer]')[0].trim();
    }
  }
  
  // 메타데이터 및 프리픽스 제거
  return questionText
    .replace(/Difficulty:.*(\r?\n|\r)/g, '')
    .replace(/Multiple Choice.*(\r?\n|\r)/g, '')
    .replace(/Short Answer.*(\r?\n|\r)/g, '')
    .replace(/Essay.*(\r?\n|\r)/g, '')
    .replace(/\*\*Problem:\*\*\s*/g, '')
    .replace(/Problem:\s*/g, '')
    .replace(/^\s*\n/gm, '')
    .trim();
};

/**
 * 문제에서 정답 추출
 */
export const extractCorrectAnswer = (problem: string): string => {
  let correctAnswer = '';
  
  // Try to find structured [Answer] section first
  const structuredAnswerMatch = problem.match(/\[Answer\]([\s\S]*?)(?=\[Solution Process\]|\[Teaching Tips\]|$)/);
  
  if (structuredAnswerMatch && structuredAnswerMatch[1]) {
    const answerText = structuredAnswerMatch[1].trim()
      .replace(/^Correct Answer:\s*/i, '')
      .replace(/^Answer:\s*/i, '')
      .trim();
    
    // 한국어 번호 처리
    const koreanNumber = answerText.match(/[①②③④]/);
    if (koreanNumber) {
      const symbol = koreanNumber[0] as keyof typeof SYMBOL_TO_LETTER;
      correctAnswer = SYMBOL_TO_LETTER[symbol];
    } else {
      // 다양한 답안 형식 처리
      for (const format of ANSWER_FORMATS) {
        const match = answerText.match(format.regex);
        if (match) {
          correctAnswer = format.extract(match);
          break;
        }
      }
      
      // 숫자 또는 전체 텍스트 사용
      if (!correctAnswer) {
        const numericMatch = answerText.match(/\d+/);
        correctAnswer = numericMatch ? numericMatch[0] : answerText;
      }
    }
  }
  
  // If no structured answer found, try to infer from problem content
  if (!correctAnswer) {
    // Look for the problem text to find the answer within options
    const questionMatch = problem.match(/\*\*Problem\*\*:([\s\S]*?)(?=\[|$)/);
    if (questionMatch && questionMatch[1]) {
      const questionText = questionMatch[1];
      
      // For rounding problems, try to determine the correct answer
      if (questionText.toLowerCase().includes('rounded')) {
        // Extract the number being rounded
        const numberMatch = questionText.match(/\b([\d,]+)\b/);
        const roundToMatch = questionText.match(/nearest (\w+)/);
        
        if (numberMatch && roundToMatch) {
          const number = parseInt(numberMatch[1].replace(/,/g, ''));
          const roundTo = roundToMatch[1];
          
          if (roundTo === 'ten') {
            const rounded = Math.round(number / 10) * 10;
            
            // Find which option matches this
            const optionMatches = questionText.match(/[①②③④]\s*([\d,]+)/g);
            if (optionMatches) {
              for (let i = 0; i < optionMatches.length; i++) {
                const optionValue = parseInt(optionMatches[i].replace(/[①②③④\s,]/g, ''));
                if (optionValue === rounded) {
                  // Return the letter equivalent (A, B, C, D) for popup compatibility
                  correctAnswer = String.fromCharCode(65 + i); // A, B, C, D
                  break;
                }
              }
            }
          } else if (roundTo === 'hundred') {
            const rounded = Math.round(number / 100) * 100;
            
            const optionMatches = questionText.match(/[①②③④]\s*([\d,]+)/g);
            if (optionMatches) {
              for (let i = 0; i < optionMatches.length; i++) {
                const optionValue = parseInt(optionMatches[i].replace(/[①②③④\s,]/g, ''));
                if (optionValue === rounded) {
                  correctAnswer = String.fromCharCode(65 + i);
                  break;
                }
              }
            }
          } else if (roundTo === 'thousand') {
            const rounded = Math.round(number / 1000) * 1000;
            
            const optionMatches = questionText.match(/[①②③④]\s*([\d,]+)/g);
            if (optionMatches) {
              for (let i = 0; i < optionMatches.length; i++) {
                const optionValue = parseInt(optionMatches[i].replace(/[①②③④\s,]/g, ''));
                if (optionValue === rounded) {
                  correctAnswer = String.fromCharCode(65 + i);
                  break;
                }
              }
            }
          }
        }
      }
    }
  }
  
  return correctAnswer;
};

/**
 * 객관식 선택지 추출
 */
export const extractOptions = (questionText: string): { options: string[], mainQuestion: string } => {
  const parts = questionText.split(/(?=[①②③④⑤]|(?:[A-D]\))|(?:\([A-D]\)))/);
  let mainQuestion = questionText;
  let options: string[] = [];
  
  if (parts.length > 1) {
    mainQuestion = parts[0].trim();
    
    for (let i = 1; i < parts.length; i++) {
      const optionText = parts[i].trim();
      const cleanOption = optionText.replace(/^[①②③④⑤]|[A-D]\)|\([A-D]\)|\s+/, '').trim();
      if (cleanOption) {
        options.push(cleanOption);
      }
    }
  }
  
  // 대안 파싱 방법
  if (options.length === 0) {
    const optionsText = questionText.substring(mainQuestion.length);
    options = optionsText.split(/[①②③④⑤]|[A-D]\)|\([A-D]\)/)
      .map(opt => opt.trim())
      .filter(opt => opt && opt !== mainQuestion);
  }
  
  return { options, mainQuestion };
};

/**
 * 질문 유형 결정
 */
export const determineQuestionType = (questionText: string, type: QuestionType): QuestionType => {
  const hasMultipleChoice = questionText.match(/[①②③④⑤]|[A-D]\)|[\(（]([A-D]|[1-5])[\)）]|\b[A-D]\./);
  return hasMultipleChoice ? 'multiple-choice' : type;
};

/**
 * 문제 전체 추출
 */
export const extractProblem = (problem: string, type: QuestionType): ExtractedProblem => {
  const questionText = extractQuestionText(problem);
  const correctAnswer = extractCorrectAnswer(problem);
  const actualType = determineQuestionType(questionText, type);
  
  const result: ExtractedProblem = {
    questionText,
    correctAnswer,
    type: actualType,
    mainQuestion: questionText
  };
  
  if (actualType === 'multiple-choice') {
    const { options, mainQuestion } = extractOptions(questionText);
    result.options = options;
    result.mainQuestion = mainQuestion;
  }
  
  if (!correctAnswer) {
    console.warn('Could not extract answer from problem:', problem);
  }
  
  return result;
};