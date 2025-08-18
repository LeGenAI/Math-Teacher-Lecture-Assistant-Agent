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
📊 **Mathematical Thinking Process**:
1. **Problem Understanding**: Clearly identify given conditions and what needs to be found
2. **Strategy Development**: Select appropriate mathematical methods and formulas
3. **Step-by-step Calculation**: Solve systematically in logical order
4. **Answer Verification**: Confirm validity and accuracy of results
5. **Generalization**: Extract principles applicable to similar problems
`;

/**
 * Few-shot Examples for Consistent Problem Generation
 */
const FEW_SHOT_EXAMPLES = {
  'multiple-choice': `
**Example Problem**:
There are 24 apples in a box. If 3 people share them equally, how many apples will each person get?

① 6 apples
② 7 apples  
③ 8 apples
④ 9 apples

**Correct Answer**: ③ 8 apples
**Explanation**: 24 ÷ 3 = 8, so each person can get 8 apples.
`,
  
  'short-answer': `
**Example Problem**:
Find the area of a rectangle with width 12cm and height 8cm.

**Correct Answer**: 96
**Explanation**: Rectangle area = width × height = 12 × 8 = 96(cm²)
`,
  
  'essay': `
**Example Problem**:
Explain how to find the length of the hypotenuse in a right triangle using the Pythagorean theorem, and provide examples of real-life applications.

**Model Answer**: The Pythagorean theorem is expressed as a² + b² = c², where a and b are the lengths of the two sides forming the right angle, and c is the length of the hypotenuse...
`
};

/**
 * Generate optimized prompt for multiple choice questions
 */
export function generateMultipleChoicePrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `You are an expert mathematics educator creating problems suitable for ${gradeContext} level in Korea. IMPORTANT: All responses must be written in English only.

📚 **Educational Objectives**:
- Apply mathematical concepts suitable for Korean curriculum
- Develop students' logical thinking and problem-solving skills
- Provide meaningful mathematical learning experiences connected to real life

💡 **Problem Generation Guidelines**:
- Set clear and easy-to-understand problem situations
- Create options where correct and incorrect answers are clearly distinguishable
- Include attractive incorrect options reflecting common student mistakes
- Use situations and contexts familiar to Korean students

${FEW_SHOT_EXAMPLES['multiple-choice']}

🎯 **Request**: Generate a multiple-choice problem similar to "${userInput}" with ${config.difficulty} difficulty level.

${REASONING_CHAIN}

📝 **Output Format** (Must be in English):
[Similar Problem]
[Clear and specific problem situation]

① [Option 1]
② [Option 2] 
③ [Option 3]
④ [Option 4]

[Answer]
[Answer number and value, e.g. "③ 24"]

[Solution Process]
**Step-by-step solution**:
1. **Problem Analysis**: [Organize given conditions]
2. **Solution Strategy**: [Mathematical method to use]
3. **Calculation Process**: [Detailed calculation steps]
4. **Answer Verification**: [Method to verify result]

[Teaching Tips]
- [Main mathematical concept in this problem]
- [Effective problem-solving approach]
- [Common mistakes students should avoid]
- [Related mathematical concepts or units]`;
}

/**
 * Generate optimized prompt for short answer questions
 */
export function generateShortAnswerPrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `You are an expert mathematics educator creating short-answer problems suitable for ${gradeContext} level in Korea. IMPORTANT: All responses must be written in English only.

📚 **Educational Objectives**:
- Evaluate accurate calculation ability and mathematical reasoning skills
- Assess understanding and application abilities of core concepts
- Develop systematic problem-solving process habits

💡 **Problem Generation Guidelines**:
- Create calculation-type problems with clear answers
- Design problems requiring step-by-step thinking processes
- Include error-prone parts to emphasize accuracy
- Adjust difficulty to match Korean curriculum grade level standards

${FEW_SHOT_EXAMPLES['short-answer']}

🎯 **Request**: Generate a short-answer problem similar to "${userInput}" with ${config.difficulty} difficulty level.

${REASONING_CHAIN}

📝 **Output Format** (Must be in English):
[Similar Problem]
[Specific and clear calculation problem]

[Answer]
[Numeric answer only, e.g. "120"]

[Solution Process]
**Step-by-step solution**:
1. **Given Conditions**: [Organize information from problem]
2. **Applied Formula**: [Mathematical formula or rule to use]
3. **Calculation Process**: [Detailed calculation steps]
4. **Final Answer**: [Result derivation and unit verification]

[Teaching Tips]
- [Core mathematical concept of the problem]
- [Required formula and its meaning]
- [Points to be careful during calculation]
- [How to use diagrams or charts]`;
}

/**
 * Generate optimized prompt for essay questions
 */
export function generateEssayPrompt(userInput: string, config: PromptConfig): string {
  const gradeContext = GRADE_LEVEL_MAP[config.difficulty];
  
  return `You are an expert mathematics educator creating essay-type problems suitable for ${gradeContext} level in Korea. IMPORTANT: All responses must be written in English only.

📚 **Educational Objectives**:
- Evaluate deep understanding and explanation abilities of mathematical concepts
- Develop logical thinking and mathematical communication skills
- Foster systematic explanation skills for problem-solving processes

💡 **Problem Generation Guidelines**:
- Create comprehensive problems requiring both concept explanation and application
- Design problems that reveal students' mathematical thinking processes
- Include open-ended problems allowing multiple solution approaches
- Connect to meaningful real-life contexts familiar to Korean students

${FEW_SHOT_EXAMPLES['essay']}

🎯 **Request**: Generate an essay-type problem similar to "${userInput}" with ${config.difficulty} difficulty level.

${REASONING_CHAIN}

📝 **Output Format** (Must be in English):
[Similar Problem]
[Comprehensive problem requiring concept understanding and explanation]

[Answer]
[Systematic and logical explanation included]

[Solution Process]
**Step-by-step solution**:
1. **Concept Review**: [Explanation of related mathematical concepts]
2. **Problem Analysis**: [Understanding problem situation and strategy development]
3. **Step-by-step Solution**: [Solution process in logical order]
4. **Conclusion**: [Final result and meaning interpretation]

[Teaching Tips]
- [Core mathematical concept and principles in this problem]
- [Methods for developing mathematical expression and explanation skills]
- [Directions for expanding to related concepts]
- [Suggestions for mathematical communication activities in classroom]`;
}

/**
 * Generate prompt for similar question generation
 */
export function generateSimilarQuestionPrompt(originalContent: string): string {
  return `You are an expert Korean mathematics education specialist who generates problems similar to the given problem. IMPORTANT: All responses must be written in English only.

📚 **Generation Goals**:
- Create problems using the same mathematical concepts and solution methods
- Maintain matching difficulty level and problem type
- Generate problems that help students with repeated learning and concept consolidation

💡 **Generation Guidelines**:
- Preserve the core mathematical concepts from the original problem
- Change the context and numbers while keeping the solution method identical
- Make appropriate changes that won't confuse students
- Adapt to situations familiar to Korean students

🔄 **Original Problem Analysis**:
${originalContent}

${REASONING_CHAIN}

📝 **Generate a new similar problem following the format above.**`;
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
  return `Please accurately evaluate the student's answer to the following math problem.

📊 **Problem Information**:
- **Problem**: ${questionText}
- **Problem Type**: ${questionType}
- **Student Answer**: ${userAnswer}
${selectedOptionText ? `- **Selected Option**: ${selectedOptionText}` : ''}
${allOptions ? `- **All Options**: ${allOptions.join(', ')}` : ''}

🎯 **Evaluation Criteria**:
1. **Accurate Calculation**: Mathematically correct solution process and answer
2. **Numerical Comparison**: Numerical match between calculated correct answer and student answer
3. **Equivalence Recognition**: Mathematically equivalent expressions (e.g., 1/2 = 0.5, 1000 = 1,000)

⚠️ **Important Notes**:
- For multiple choice, ignore option symbols (A/B/C/D) and compare only numerical values
- Be lenient with unit or notation differences
- Accept rounding or approximate values when reasonable

🏆 **Educational Feedback Guidelines**:
- For correct answers: Encourage student achievement and reinforce related concepts
- For incorrect answers: Specifically point out mistake areas and provide improvement directions
- In all cases: Write in Korean with a friendly and constructive tone

📝 **Response must be in the following JSON format only**:
{
  "isCorrect": true or false,
  "feedback": "정답입니다! or 아쉽습니다. + specific educational feedback (in Korean)"
}`;
}