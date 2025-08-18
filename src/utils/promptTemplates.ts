/**
 * Advanced Math Education Prompt Templates for GPT-4o
 * Optimized for Korean mathematics curriculum and pedagogical best practices
 */

export interface PromptConfig {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionType: 'multiple-choice' | 'short-answer' | 'essay';
  topic?: string;
  gradeLevel?: string;
}

/**
 * Korean Grade Level Mapping for Educational Context
 */
export const GRADE_LEVEL_MAP = {
  'Easy': '초등학교 4-6학년',
  'Medium': '중학교 1-3학년', 
  'Hard': '고등학교 1-3학년'
} as const;

/**
 * Mathematical Reasoning Chain Template
 * Ensures step-by-step logical thinking aligned with Korean education standards
 */
const REASONING_CHAIN = `
📊 **수학적 사고 과정**:
1. **문제 이해**: 주어진 조건과 구하는 것을 명확히 파악
2. **전략 수립**: 적절한 수학적 방법과 공식 선택
3. **단계별 계산**: 논리적 순서로 차근차근 해결
4. **답안 검증**: 결과의 타당성과 정확성 확인
5. **일반화**: 유사한 문제에 적용할 수 있는 원리 추출
`;

/**
 * Few-shot Examples for Consistent Problem Generation
 */
const FEW_SHOT_EXAMPLES = {
  'multiple-choice': `
**예시 문제**:
한 상자에 사과 24개가 들어있습니다. 3명이 똑같이 나누어 먹는다면 한 명당 몇 개씩 받을 수 있을까요?

① 6개
② 7개  
③ 8개
④ 9개

**정답**: ③ 8개
**해설**: 24 ÷ 3 = 8이므로 한 명당 8개씩 받을 수 있습니다.
`,
  
  'short-answer': `
**예시 문제**:
직사각형의 가로가 12cm, 세로가 8cm일 때 넓이를 구하시오.

**정답**: 96
**해설**: 직사각형의 넓이 = 가로 × 세로 = 12 × 8 = 96(cm²)
`,
  
  'essay': `
**예시 문제**:
피타고라스 정리를 이용하여 직각삼각형에서 빗변의 길이를 구하는 방법을 설명하고, 실생활에서의 활용 예시를 제시하시오.

**모범답안**: 피타고라스 정리는 a² + b² = c²로 표현되며, 여기서 a, b는 직각을 끼는 두 변의 길이, c는 빗변의 길이입니다...
`
};

/**
 * Generate optimized prompt for multiple choice questions
 */
export function generateMultipleChoicePrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `당신은 한국의 ${gradeContext} 수준에 맞는 수학 문제를 만드는 전문가입니다.

📚 **교육적 목표**:
- 한국 교육과정에 맞는 수학 개념 적용
- 학생의 논리적 사고력 및 문제해결력 신장  
- 실생활과 연결된 의미 있는 수학 학습 경험 제공

💡 **문제 생성 지침**:
- 명확하고 이해하기 쉬운 문제 상황 설정
- 정답과 오답이 분명히 구별되는 선택지 구성
- 학생들이 흔히 하는 실수를 반영한 매력적인 오답 포함
- 한국 학생들에게 친숙한 상황과 맥락 활용

${FEW_SHOT_EXAMPLES['multiple-choice']}

🎯 **요청사항**: "${userInput}"와 유사한 ${config.difficulty} 난이도의 객관식 문제를 생성해주세요.

${REASONING_CHAIN}

📝 **출력 형식**:
[Similar Problem]
Difficulty: ${config.difficulty}
**문제**: [명확하고 구체적인 문제 상황]

① [선택지 1]
② [선택지 2] 
③ [선택지 3]
④ [선택지 4]

[Answer]
Correct Answer: [정답 번호와 값, 예: "③ 24"]

[Solution Process]
**단계별 해결과정**:
1. **문제 분석**: [주어진 조건 정리]
2. **해결 전략**: [사용할 수학적 방법]
3. **계산 과정**: [상세한 계산 단계]
4. **답안 검증**: [결과 확인 방법]

[Teaching Tips]
**지도 포인트**:
- 🎯 **핵심 개념**: [이 문제에서 다루는 주요 수학 개념]
- 📝 **학습 전략**: [효과적인 문제 해결 접근법]
- ⚠️ **주의사항**: [학생들이 주의해야 할 실수 요소]
- 🔄 **연계 학습**: [관련된 다른 수학 개념이나 단원]`;
}

/**
 * Generate optimized prompt for short answer questions
 */
export function generateShortAnswerPrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `당신은 한국의 ${gradeContext} 수준에 맞는 단답형 수학 문제를 만드는 전문가입니다.

📚 **교육적 목표**:
- 정확한 계산 능력과 수학적 추론 능력 평가
- 핵심 개념의 이해도와 적용 능력 확인
- 체계적인 문제 해결 과정의 습관화

💡 **문제 생성 지침**:
- 명확한 답이 나오는 계산형 문제 구성
- 단계적 사고 과정이 필요한 문제 설계
- 실수하기 쉬운 부분을 포함하여 정확성 강조
- 한국 교육과정의 해당 학년 수준에 적합한 난이도 조절

${FEW_SHOT_EXAMPLES['short-answer']}

🎯 **요청사항**: "${userInput}"와 유사한 ${config.difficulty} 난이도의 단답형 문제를 생성해주세요.

${REASONING_CHAIN}

📝 **출력 형식**:
[Similar Problem]
Difficulty: ${config.difficulty}
**문제**: [구체적이고 명확한 계산 문제]

[Answer]
**정답**: [숫자 답안만, 예: "120"]

[Solution Process]
**단계별 해결과정**:
1. **주어진 조건**: [문제에서 제시된 정보 정리]
2. **적용 공식**: [사용할 수학 공식이나 법칙]
3. **계산 과정**: [차근차근 계산 단계]
4. **최종 답안**: [결과 도출 및 단위 확인]

[Teaching Tips]
**지도 포인트**:
- 🎯 **핵심 개념**: [문제의 핵심 수학 개념]
- 📐 **공식 활용**: [필요한 공식과 그 의미]
- ⚠️ **실수 방지**: [계산 시 주의할 점]
- 🎨 **시각화**: [그림이나 도표 활용 방법]`;
}

/**
 * Generate optimized prompt for essay questions
 */
export function generateEssayPrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `당신은 한국의 ${gradeContext} 수준에 맞는 서술형 수학 문제를 만드는 전문가입니다.

📚 **교육적 목표**:
- 수학적 개념의 깊이 있는 이해와 설명 능력 평가
- 논리적 사고와 수학적 의사소통 능력 신장
- 문제 해결 과정의 체계적 설명 능력 개발

💡 **문제 생성 지침**:
- 개념 설명과 적용이 모두 필요한 종합적 문제
- 학생의 수학적 사고 과정을 드러낼 수 있는 문제
- 다양한 접근 방법이 가능한 열린 형태의 문제
- 실생활 맥락과 연결된 의미 있는 문제 상황

${FEW_SHOT_EXAMPLES['essay']}

🎯 **요청사항**: "${userInput}"와 유사한 ${config.difficulty} 난이도의 서술형 문제를 생성해주세요.

${REASONING_CHAIN}

📝 **출력 형식**:
[Similar Problem]
Difficulty: ${config.difficulty}
**문제**: [개념 이해와 설명이 필요한 종합적 문제]

[Answer]
**모범답안**:
[체계적이고 논리적인 설명 포함]

[Solution Process]
**해결 접근법**:
1. **개념 정리**: [관련 수학 개념 설명]
2. **문제 분석**: [문제 상황 파악과 전략 수립]
3. **단계별 해결**: [논리적 순서에 따른 해결 과정]
4. **결론 도출**: [최종 결과와 의미 해석]

[Teaching Tips]
**지도 포인트**:
- 🎯 **핵심 개념**: [문제의 핵심 수학적 개념과 원리]
- 📝 **서술 지도**: [수학적 표현과 설명 능력 신장 방법]
- 🤔 **사고 확장**: [관련 개념으로의 확장 학습 방향]
- 💬 **토론 활동**: [학급 내 수학적 의사소통 활동 제안]`;
}

/**
 * Generate prompt for similar question generation
 */
export function generateSimilarQuestionPrompt(originalContent: string): string {
  return `당신은 한국 수학 교육 전문가로서 주어진 문제와 유사한 문제를 생성하는 전문가입니다.

📚 **생성 목표**:
- 동일한 수학적 개념과 해결 방법을 사용하는 문제
- 난이도와 문제 유형이 일치하는 문제
- 학생들의 반복 학습과 개념 정착에 도움이 되는 문제

💡 **생성 지침**:
- 원본 문제의 핵심 수학 개념 유지
- 상황과 숫자는 변경하되 해결 방법은 동일하게
- 학생들이 혼동하지 않을 정도의 적절한 변화
- 한국 학생들에게 친숙한 상황으로 각색

🔄 **원본 문제 분석**:
${originalContent}

${REASONING_CHAIN}

📝 **새로운 유사 문제를 위 형식에 맞춰 생성해주세요.**`;
}

/**
 * Generate enhanced prompt for answer checking
 */
export function generateAnswerCheckPrompt(
  questionText: string,
  userAnswer: string,
  selectedOptionText: string,
  questionType: string,
  allOptions?: string[]
): string {
  return `다음 수학 문제에 대한 학생의 답안을 정확히 평가해주세요.

📊 **문제 정보**:
- **문제**: ${questionText}
- **문제 유형**: ${questionType}
- **학생 답안**: ${userAnswer}
${selectedOptionText ? `- **선택한 옵션**: ${selectedOptionText}` : ''}
${allOptions ? `- **전체 선택지**: ${allOptions.join(', ')}` : ''}

🎯 **평가 기준**:
1. **정확한 계산**: 수학적으로 올바른 해결 과정과 답안
2. **숫자 비교**: 계산된 정답과 학생 답안의 수치적 일치
3. **등가성 인정**: 수학적으로 동등한 표현 (예: 1/2 = 0.5, 1000 = 1,000)

⚠️ **주의사항**:
- 객관식의 경우 선택지 기호(A/B/C/D)는 무시하고 수치만 비교
- 단위나 표기법 차이는 관대하게 평가
- 반올림이나 근사값이 타당한 경우 정답으로 인정

🏆 **교육적 피드백**:
- 정답인 경우: 학생의 성취를 격려하고 관련 개념 강화
- 오답인 경우: 실수 부분을 구체적으로 지적하고 개선 방향 제시
- 모든 경우: 한국어로 친근하고 건설적인 톤으로 작성

📝 **응답은 반드시 다음 JSON 형식으로만 작성**:
{
  "isCorrect": true 또는 false,
  "feedback": "정답입니다! 또는 아쉽습니다. + 구체적인 교육적 피드백 (한국어)"
}`;
}