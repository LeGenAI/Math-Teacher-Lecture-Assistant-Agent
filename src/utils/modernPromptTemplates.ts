/**
 * Modern Prompt Engineering Templates for GPT-4.1-2025-04-14
 * Optimized with structured outputs, reasoning chains, and educational best practices
 */

// Educational response types are now defined locally

// Enhanced configuration interfaces
export interface ModernPromptConfig {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionType: 'multiple-choice' | 'short-answer' | 'essay' | 'problem-solving';
  topic?: string;
  gradeLevel?: string;
  learningObjectives?: string[];
  culturalContext?: 'korean' | 'international';
  reasoningDepth?: 'surface' | 'deep' | 'expert';
  structuredOutput?: boolean;
  visualAids?: boolean;
}

// Educational standards alignment
export const KOREAN_CURRICULUM_MAPPING = {
  elementary: {
    grades: [1, 2, 3, 4, 5, 6],
    topics: ['number-operations', 'measurement', 'geometry', 'patterns', 'data-probability'],
    difficulty_range: ['Easy', 'Medium'] as const
  },
  middle: {
    grades: [7, 8, 9],
    topics: ['algebra', 'geometry', 'functions', 'statistics', 'probability'],
    difficulty_range: ['Medium', 'Hard'] as const
  },
  high: {
    grades: [10, 11, 12],
    topics: ['advanced-algebra', 'calculus', 'statistics', 'geometry', 'discrete-math'],
    difficulty_range: ['Hard'] as const
  }
} as const;

// Modern reasoning templates with metacognitive elements
const ENHANCED_REASONING_FRAMEWORKS = {
  mathematical_modeling: `
🧮 **Mathematical Modeling Process**:
1. **Problem Understanding** → Identify variables, constraints, and objectives
2. **Mathematical Representation** → Translate real-world context into mathematical language
3. **Solution Strategy** → Select appropriate mathematical tools and methods
4. **Computation & Analysis** → Execute calculations with verification steps
5. **Interpretation & Validation** → Connect mathematical results back to original context
6. **Reflection & Extension** → Consider alternative approaches and generalizations
`,

  conceptual_understanding: `
🎯 **Conceptual Learning Framework**:
1. **Activation** → Connect to prior knowledge and experiences
2. **Exploration** → Investigate mathematical relationships and patterns
3. **Formalization** → Establish formal definitions and procedures
4. **Application** → Practice in varied contexts with scaffolding
5. **Integration** → Link to broader mathematical concepts and real-world applications
6. **Metacognition** → Reflect on learning process and strategy effectiveness
`,

  problem_solving_heuristics: `
💡 **Problem-Solving Heuristics**:
1. **Understand** → Parse problem statement, identify knowns/unknowns
2. **Strategize** → Consider multiple approaches (work backwards, patterns, analogies)
3. **Execute** → Implement chosen strategy with systematic documentation
4. **Verify** → Check reasonableness, alternative solutions, edge cases
5. **Communicate** → Articulate reasoning clearly for others to follow
6. **Generalize** → Extract principles for similar future problems
`
};

/**
 * Generate structured educational prompt with GPT-4.1 optimizations
 */
export function generateStructuredEducationalPrompt(
  userInput: string,
  config: ModernPromptConfig
): string {
  const {
    difficulty,
    questionType,
    topic = userInput,
    gradeLevel,
    learningObjectives = [],
    culturalContext = 'korean',
    // reasoningDepth = 'deep', // Currently not used in implementation but kept for future extensibility
    structuredOutput = true,
    visualAids = true
  } = config;

  console.log('Using topic:', topic); // Use the topic variable
  const contextualFramework = getContextualFramework(culturalContext);
  const reasoningFramework = getReasoningFramework(questionType);
  const outputSchema = structuredOutput ? getStructuredOutputInstructions() : '';

  return `You are an expert Korean mathematics education specialist using advanced AI reasoning capabilities. Create comprehensive educational content that aligns with modern pedagogical principles and Korean National Curriculum standards.

**CRITICAL REQUIREMENT: All responses must be written in English only. Do not use Korean language in any part of your response.**

${contextualFramework}

${reasoningFramework}

📝 **Content Generation Request**:
Topic: "${userInput}"
Target Difficulty: ${difficulty}
Question Type: ${questionType}
${gradeLevel ? `Grade Level: ${gradeLevel}` : ''}
${learningObjectives.length > 0 ? `Learning Objectives: ${learningObjectives.join(', ')}` : ''}

🎯 **Educational Quality Standards**:
- **Mathematical Rigor**: Ensure all mathematical content is accurate and age-appropriate
- **Pedagogical Soundness**: Apply research-based teaching strategies
- **Cultural Relevance**: Use familiar Korean contexts and examples
- **Cognitive Load Management**: Present information in digestible chunks
- **Multiple Representations**: Include numerical, algebraic, geometric, and verbal representations
- **Assessment Alignment**: Match Korean national assessment formats and expectations

${getQuestionTypeSpecifics(questionType)}

🔍 **Advanced Reasoning Requirements** (GPT-4.1):
- Use multi-step logical reasoning with explicit validation at each step
- Generate alternative solution pathways and compare their efficiency
- Identify common misconceptions and address them proactively
- Provide metacognitive prompts to support student self-regulation
- Create connections to prior learning and future mathematical concepts

${visualAids ? `
🎨 **Visual Learning Integration**:
- Describe visual representations that would enhance understanding
- Suggest manipulatives or technology tools for hands-on exploration
- Include geometric interpretations where applicable
- Recommend graphical analysis for algebraic concepts
` : ''}

${outputSchema}

**Remember**: Your response should demonstrate the advanced reasoning capabilities of GPT-4.1 while maintaining accessibility for the target audience. Focus on building deep conceptual understanding rather than just procedural fluency.

**LANGUAGE REQUIREMENT: Respond entirely in English. Korean language is strictly prohibited in all sections including examples, explanations, and mathematical content.**`;
}

/**
 * Get contextual framework based on cultural context and grade level
 */
function getContextualFramework(context: string): string {
  if (context === 'korean') {
    return `
🇰🇷 **Korean Educational Context**:
- Align with 2022 Revised National Mathematics Curriculum
- Incorporate Korean cultural elements (traditional games, festivals, landmarks)
- Use Korean measurement systems and currency (원, 미터, 킬로그램)
- Reference Korean academic calendar and testing periods
- Support both individual and collaborative learning approaches valued in Korean education
- Connect to Korean STEAM education initiatives where relevant
`;
  }
  
  return `
🌏 **International Educational Context**:
- Follow research-based global mathematics education standards
- Use culturally neutral examples with universal appeal
- Include diverse problem-solving approaches from different mathematical traditions
- Emphasize mathematical communication and reasoning skills
- Connect to real-world applications across various cultures
`;
}

/**
 * Get reasoning framework based on question type and depth
 */
function getReasoningFramework(questionType: string): string {
  const frameworks = ENHANCED_REASONING_FRAMEWORKS;
  
  switch (questionType) {
    case 'problem-solving':
      return frameworks.problem_solving_heuristics;
    case 'essay':
      return frameworks.conceptual_understanding;
    default:
      return frameworks.mathematical_modeling;
  }
}

/**
 * Get question type specific requirements
 */
function getQuestionTypeSpecifics(questionType: string): string {
  switch (questionType) {
    case 'multiple-choice':
      return `
📊 **Multiple Choice Excellence**:
- Create one clearly correct answer with mathematical justification
- Design 3-4 distractors based on common errors and misconceptions
- Ensure options are parallel in structure and plausible
- Include "all of the above" or "none of the above" only when pedagogically valuable
- Vary complexity of calculations required to eliminate random guessing
- Provide detailed explanations for why each incorrect option is wrong
`;

    case 'short-answer':
      return `
✍️ **Short Answer Precision**:
- Design problems with unique numerical or algebraic answers
- Include problems requiring 2-3 computational steps maximum
- Specify units and degree of precision expected in answers
- Create problems where partial credit can be awarded for process
- Include estimation checks students can use to verify reasonableness
- Provide multiple valid solution approaches where possible
`;

    case 'essay':
      return `
📝 **Essay Response Framework**:
- Pose questions requiring explanation, justification, or comparison
- Include multiple components: definition, example, application, extension
- Create rubrics focusing on mathematical reasoning and communication
- Encourage use of multiple representations (verbal, symbolic, graphical)
- Design prompts that reveal depth of conceptual understanding
- Include real-world connections requiring mathematical modeling
`;

    case 'problem-solving':
      return `
🧩 **Complex Problem Solving**:
- Present authentic, open-ended scenarios requiring mathematical modeling
- Include problems with multiple solution pathways and representations
- Require students to make and justify mathematical decisions
- Include problems where students must identify needed information
- Create scenarios requiring integration of multiple mathematical concepts
- Encourage reflection on problem-solving strategies and effectiveness
`;

    default:
      return '';
  }
}

/**
 * Get structured output instructions for JSON responses
 */
function getStructuredOutputInstructions(): string {
  return `
📋 **REQUIRED JSON OUTPUT FORMAT**:
Respond with a valid JSON object following this exact structure:

{
  "type": "educational_content",
  "sections": {
    "problem": {
      "content": "Complete problem statement with clear context",
      "difficulty": "${'"Easy" | "Medium" | "Hard"'}",
      "type": "${'"multiple-choice" | "short-answer" | "essay" | "problem-solving"'}",
      "options": ["Option A", "Option B", "Option C", "Option D"] // Only for multiple-choice
    },
    "answer": {
      "correct_answer": "The definitive correct answer",
      "explanation": "Clear explanation of why this is correct"
    },
    "solution": {
      "steps": [
        {
          "title": "Step title (e.g., 'Identify Given Information')",
          "content": "Detailed explanation of this step",
          "math_expression": "Mathematical notation if applicable"
        }
        // Additional steps as needed
      ]
    },
    "teaching_tips": {
      "tips": [
        {
          "type": "concept" | "strategy" | "warning" | "extension",
          "content": "Practical teaching advice or insight"
        }
        // Additional tips as needed
      ]
    },
    "assessment_criteria": {
      "rubric_points": [
        {
          "criterion": "Mathematical accuracy",
          "description": "How to evaluate mathematical correctness"
        }
        // Additional criteria as needed
      ]
    },
    "differentiation": {
      "supports": [
        "Scaffolding suggestions for struggling learners"
      ],
      "extensions": [
        "Challenge variations for advanced learners"
      ]
    }
  }
}

**CRITICAL**: 
1. Ensure your response is valid JSON that can be parsed by JSON.parse(). No additional text outside the JSON structure.
2. All content within the JSON must be written in English only. No Korean language is allowed.
`;
}

/**
 * Generate assessment-focused prompt with modern evaluation strategies
 */
export function generateAssessmentPrompt(
  problemContent: string,
  studentResponse: string,
  config: ModernPromptConfig
): string {
  return `You are an expert mathematics educator using advanced AI reasoning to provide comprehensive assessment feedback.

📊 **Assessment Context**:
Problem: ${problemContent}
Student Response: ${studentResponse}
Question Type: ${config.questionType}
Difficulty Level: ${config.difficulty}

🎯 **Advanced Assessment Framework**:
1. **Mathematical Accuracy Analysis**
   - Verify computational correctness with step-by-step checking
   - Identify conceptual understanding vs. procedural errors
   - Evaluate appropriate use of mathematical notation and language

2. **Reasoning Process Evaluation**
   - Assess logical flow and mathematical justification
   - Identify gaps in reasoning or unsupported jumps
   - Evaluate strategy selection and implementation

3. **Communication Assessment**
   - Analyze clarity and organization of mathematical explanation
   - Evaluate use of appropriate mathematical vocabulary
   - Assess completeness of response relative to question demands

4. **Misconception Identification**
   - Identify underlying conceptual misunderstandings
   - Distinguish between calculation errors and conceptual gaps
   - Provide targeted remediation suggestions

📋 **Required Assessment Output**:
Provide a comprehensive evaluation in the following JSON structure:

{
  "assessment_result": {
    "overall_score": {
      "percentage": 0-100,
      "letter_grade": "A|B|C|D|F",
      "proficiency_level": "Exceeds|Meets|Approaching|Below"
    },
    "detailed_analysis": {
      "mathematical_accuracy": {
        "score": 0-4,
        "feedback": "Specific feedback on correctness"
      },
      "reasoning_process": {
        "score": 0-4,
        "feedback": "Evaluation of logical thinking"
      },
      "mathematical_communication": {
        "score": 0-4,
        "feedback": "Assessment of explanation clarity"
      }
    },
    "identified_misconceptions": [
      {
        "misconception": "Description of specific misunderstanding",
        "evidence": "How it manifests in student response",
        "remediation": "Targeted teaching suggestion"
      }
    ],
    "positive_aspects": [
      "Specific strengths to acknowledge and reinforce"
    ],
    "improvement_areas": [
      {
        "area": "Specific skill or concept needing work",
        "suggestion": "Concrete recommendation for improvement",
        "resources": "Suggested practice or learning activities"
      }
    ],
    "next_steps": {
      "immediate": "What student should work on next",
      "long_term": "Broader learning goals to pursue",
      "teacher_actions": "Recommended instructional responses"
    }
  }
}

**Assessment Principles**:
- Focus on growth and learning rather than just correctness
- Provide specific, actionable feedback
- Acknowledge effort and partial understanding
- Connect to broader mathematical learning goals
- Use encouraging, supportive tone while maintaining academic rigor`;
}

/**
 * Generate differentiation prompt for diverse learners
 */
export function generateDifferentiationPrompt(
  baseContent: string,
  learnerProfile: {
    level: 'below' | 'at' | 'above' | 'advanced';
    needs: string[];
    strengths: string[];
    challenges: string[];
  },
  // config parameter not currently used but kept for future extensibility
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _config?: ModernPromptConfig
): string {
  return `Create differentiated mathematical content that meets diverse learning needs while maintaining high expectations for all students.

📚 **Base Content**: ${baseContent}

👤 **Learner Profile**:
- Achievement Level: ${learnerProfile.level} grade level expectations
- Learning Needs: ${learnerProfile.needs.join(', ')}
- Strengths: ${learnerProfile.strengths.join(', ')}
- Challenges: ${learnerProfile.challenges.join(', ')}

🎯 **Differentiation Strategies**:

**Content Differentiation**:
- Adjust complexity while maintaining core learning objectives
- Provide multiple entry points to the same mathematical concepts
- Include prerequisite skills review where needed
- Offer extension opportunities for advanced understanding

**Process Differentiation**:
- Vary instructional approaches (visual, auditory, kinesthetic)
- Provide different levels of scaffolding and support
- Offer choice in problem-solving strategies
- Include collaborative and independent work options

**Product Differentiation**:
- Multiple ways for students to demonstrate understanding
- Various formats for mathematical communication
- Different complexity levels for final products
- Options for creative mathematical expression

**Learning Environment**:
- Flexible grouping strategies
- Appropriate challenge level to promote growth
- Supportive classroom culture celebrating mathematical thinking
- Access to necessary tools and resources

Generate a comprehensive differentiation plan addressing all aspects while ensuring mathematical rigor and learning progression.`;
}

/**
 * Legacy compatibility function for existing codebase
 */
export function generateMultipleChoicePrompt(userInput: string, config: { difficulty: string; questionType: string; topic?: string }): string {
  const modernConfig: ModernPromptConfig = {
    difficulty: config.difficulty as 'Easy' | 'Medium' | 'Hard',
    questionType: 'multiple-choice',
    topic: config.topic,
    structuredOutput: false // Maintain legacy format
  };

  return generateStructuredEducationalPrompt(userInput, modernConfig);
}

export function generateShortAnswerPrompt(userInput: string, config: { difficulty: string; questionType: string; topic?: string }): string {
  const modernConfig: ModernPromptConfig = {
    difficulty: config.difficulty as 'Easy' | 'Medium' | 'Hard',
    questionType: 'short-answer',
    topic: config.topic,
    structuredOutput: false
  };

  return generateStructuredEducationalPrompt(userInput, modernConfig);
}

export function generateEssayPrompt(userInput: string, config: { difficulty: string; questionType: string; topic?: string }): string {
  const modernConfig: ModernPromptConfig = {
    difficulty: config.difficulty as 'Easy' | 'Medium' | 'Hard',
    questionType: 'essay',
    topic: config.topic,
    structuredOutput: false
  };

  return generateStructuredEducationalPrompt(userInput, modernConfig);
}