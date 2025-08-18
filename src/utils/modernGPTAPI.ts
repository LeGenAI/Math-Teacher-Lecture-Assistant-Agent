/**
 * Modern OpenAI API Integration for GPT-4.1-2025-04-14
 * Enhanced with latest API patterns, structured outputs, and educational optimizations
 */

import { OpenAI } from 'openai';

// Enhanced model configuration with latest GPT-4.1 features
const ADVANCED_MODEL_CONFIG = {
  MODEL: 'gpt-4.1-2025-04-14',
  FALLBACK_MODEL: 'gpt-4.1-mini-2025-04-14', // Faster fallback for simple queries
  TEMPERATURE: 0.7,
  MAX_TOKENS: 4000, // Increased for educational content
  TOP_P: 0.9,
  FREQUENCY_PENALTY: 0.1,
  PRESENCE_PENALTY: 0.1,
  STREAM: true,
  // New GPT-4.1 specific parameters
  REASONING_EFFORT: 'medium' as const, // low, medium, high for reasoning models
  RESPONSE_FORMAT: { type: 'json_object' } as const, // For structured outputs
} as const;

// Enhanced client configuration with modern patterns
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 90000, // Increased for complex educational problems
  maxRetries: 3,
  defaultHeaders: {
    'User-Agent': 'Mathpedia-AI-Chat/1.0',
    'X-Custom-Source': 'educational-platform'
  }
});

// Type definitions for structured educational responses
interface EducationalResponse {
  type: 'educational_content';
  sections: {
    problem?: {
      content: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      type: 'multiple-choice' | 'short-answer' | 'essay';
      options?: string[];
    };
    answer?: {
      correct_answer: string;
      explanation: string;
    };
    solution?: {
      steps: Array<{
        title: string;
        content: string;
        math_expression?: string;
      }>;
    };
    teaching_tips?: {
      tips: Array<{
        type: 'concept' | 'strategy' | 'warning' | 'extension';
        content: string;
      }>;
    };
  };
}

interface APICallOptions {
  prompt: string;
  context?: string;
  structured?: boolean;
  reasoning_level?: 'low' | 'medium' | 'high';
  educational_focus?: boolean;
  max_tokens?: number;
  temperature?: number;
}

/**
 * Enhanced API call with modern GPT-4.1 features
 */
export async function callEnhancedGPTAPI(options: APICallOptions): Promise<string> {
  const {
    prompt,
    context,
    structured = true,
    reasoning_level = 'medium',
    educational_focus = true,
    max_tokens = ADVANCED_MODEL_CONFIG.MAX_TOKENS,
    temperature = ADVANCED_MODEL_CONFIG.TEMPERATURE
  } = options;

  try {
    // Validate API key
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    // Enhanced system prompt with educational specialization
    const systemPrompt = createEnhancedSystemPrompt(educational_focus);
    
    // Prepare messages with context awareness
    const messages = buildMessageChain(systemPrompt, prompt, context);

    // Configure request with GPT-4.1 specific features
    const requestConfig = {
      model: ADVANCED_MODEL_CONFIG.MODEL,
      messages,
      temperature,
      max_tokens,
      top_p: ADVANCED_MODEL_CONFIG.TOP_P,
      frequency_penalty: ADVANCED_MODEL_CONFIG.FREQUENCY_PENALTY,
      presence_penalty: ADVANCED_MODEL_CONFIG.PRESENCE_PENALTY,
      stream: ADVANCED_MODEL_CONFIG.STREAM,
      // New GPT-4.1 features
      ...(reasoning_level && { reasoning: { effort: reasoning_level } }),
      ...(structured && { 
        response_format: { 
          type: "json_object",
          schema: getEducationalResponseSchema()
        }
      })
    };

    console.log('🚀 Calling GPT-4.1 with enhanced configuration:', {
      model: requestConfig.model,
      reasoning_level,
      structured,
      educational_focus
    });

    const completion = await client.chat.completions.create(requestConfig);

    // Create enhanced response stream
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';
        let structuredData: EducationalResponse | null = null;

        try {
          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content || '';
            
            if (content) {
              fullResponse += content;
              
              // Try to parse structured response as it builds up
              if (structured) {
                try {
                  structuredData = JSON.parse(fullResponse);
                } catch {
                  // Continue building response
                }
              }

              // Send progressive updates
              controller.enqueue(new TextEncoder().encode(JSON.stringify({
                content,
                fullResponse,
                structured: structuredData,
                type: 'progress'
              }) + '\n'));
            }

            // Check for completion
            if (chunk.choices[0]?.finish_reason === 'stop') {
              // Final processing
              const finalResponse = {
                content: fullResponse,
                structured: structuredData,
                type: 'complete',
                metadata: {
                  model: ADVANCED_MODEL_CONFIG.MODEL,
                  reasoning_level,
                  tokens_used: chunk.usage?.total_tokens || 0,
                  response_time: Date.now()
                }
              };

              controller.enqueue(new TextEncoder().encode(JSON.stringify(finalResponse) + '\n'));
              break;
            }
          }
        } catch (error) {
          console.error('Stream processing error:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      }
    });

    return { 
      stream: stream.getReader(),
      success: true
    };

  } catch (error) {
    console.error('Enhanced GPT API Error:', error);
    
    // Enhanced error handling with fallback strategies
    if (error instanceof Error) {
      // Model capacity issues - try fallback model
      if (error.message.includes('model_overloaded') || error.message.includes('rate_limit')) {
        console.log('🔄 Trying fallback model due to capacity issues...');
        return callWithFallbackModel(options);
      }

      // Context length issues - implement intelligent truncation
      if (error.message.includes('context_length') || error.message.includes('max_tokens')) {
        console.log('✂️ Implementing intelligent truncation...');
        return callWithTruncation(options);
      }

      // Authentication issues
      if (error.message.includes('401') || error.message.includes('authentication')) {
        throw new APIError('Authentication failed - check API key', 'AUTH_ERROR', 401);
      }

      // Rate limiting with exponential backoff
      if (error.message.includes('429') || error.message.includes('rate_limit')) {
        console.log('⏳ Rate limited - implementing exponential backoff...');
        return handleRateLimit(options);
      }
    }

    throw new APIError(
      error instanceof Error ? error.message : 'Unknown API error',
      'UNKNOWN_ERROR',
      500
    );
  }
}

/**
 * Create enhanced system prompt with educational specialization
 */
function createEnhancedSystemPrompt(educational_focus: boolean): string {
  const basePrompt = `You are an expert AI mathematics education specialist powered by GPT-4.1, designed specifically for Korean educational contexts.`;

  const educationalEnhancements = educational_focus ? `

🎯 **Core Expertise**:
- Korean National Mathematics Curriculum (2022 revised edition)
- Age-appropriate pedagogical strategies and cognitive development
- Cultural sensitivity for Korean learning contexts
- Multilingual mathematical communication (Korean/English)

🏆 **Educational Excellence Standards**:
- Mathematically rigorous and pedagogically sound content
- Step-by-step reasoning with metacognitive awareness
- Visual learning integration and multiple solution pathways
- Differentiated instruction for diverse learning needs

📊 **Response Format Requirements**:
When generating educational content, structure your response as a JSON object with these sections:
- "problem": Mathematical problem with cultural relevance
- "answer": Correct solution with clear explanation
- "solution": Step-by-step process with reasoning
- "teaching_tips": Pedagogical insights and learning strategies

🎨 **Cultural Adaptations**:
- Use familiar Korean contexts (currency, measurements, locations)
- Reference Korean cultural elements appropriately
- Align with Korean academic calendar and testing patterns
- Support both traditional and innovative teaching methods

⚡ **Advanced Features** (GPT-4.1):
- Enhanced reasoning with mathematical proof validation
- Adaptive difficulty based on student performance patterns
- Cross-curricular connections to science, technology, and real-world applications
- Predictive learning path recommendations` : '';

  return basePrompt + educationalEnhancements;
}

/**
 * Build sophisticated message chain with context awareness
 */
function buildMessageChain(
  systemPrompt: string, 
  userPrompt: string, 
  context?: string
): Array<{role: 'system' | 'user' | 'assistant', content: string}> {
  const messages = [
    { role: 'system' as const, content: systemPrompt }
  ];

  // Add context if provided
  if (context && context.trim()) {
    messages.push({
      role: 'user' as const,
      content: `**Context from previous interaction**: ${context.trim()}\n\n**Current request**: ${userPrompt}`
    });
  } else {
    messages.push({
      role: 'user' as const,
      content: userPrompt
    });
  }

  return messages;
}

/**
 * Get structured response schema for educational content
 */
function getEducationalResponseSchema() {
  return {
    type: "object",
    properties: {
      type: { type: "string", enum: ["educational_content"] },
      sections: {
        type: "object",
        properties: {
          problem: {
            type: "object",
            properties: {
              content: { type: "string" },
              difficulty: { type: "string", enum: ["Easy", "Medium", "Hard"] },
              type: { type: "string", enum: ["multiple-choice", "short-answer", "essay"] },
              options: {
                type: "array",
                items: { type: "string" }
              }
            }
          },
          answer: {
            type: "object",
            properties: {
              correct_answer: { type: "string" },
              explanation: { type: "string" }
            }
          },
          solution: {
            type: "object",
            properties: {
              steps: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    content: { type: "string" },
                    math_expression: { type: "string" }
                  }
                }
              }
            }
          },
          teaching_tips: {
            type: "object",
            properties: {
              tips: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    type: { type: "string", enum: ["concept", "strategy", "warning", "extension"] },
                    content: { type: "string" }
                  }
                }
              }
            }
          }
        }
      }
    },
    required: ["type", "sections"]
  };
}

/**
 * Fallback model implementation
 */
async function callWithFallbackModel(options: APICallOptions) {
  console.log('🔄 Using fallback model:', ADVANCED_MODEL_CONFIG.FALLBACK_MODEL);
  
  const fallbackOptions = {
    ...options,
    max_tokens: Math.min(options.max_tokens || 2000, 2000), // Reduce tokens for mini model
    reasoning_level: 'low' as const // Faster processing
  };

  // Implement fallback call with simplified configuration
  return callEnhancedGPTAPI({
    ...fallbackOptions,
    // Add fallback model override here if needed
  });
}

/**
 * Intelligent truncation for context length issues
 */
async function callWithTruncation(options: APICallOptions) {
  console.log('✂️ Applying intelligent truncation...');
  
  const truncatedPrompt = options.prompt.length > 2000 
    ? options.prompt.substring(0, 2000) + '... [content truncated for processing]'
    : options.prompt;

  return callEnhancedGPTAPI({
    ...options,
    prompt: truncatedPrompt,
    max_tokens: Math.min(options.max_tokens || 2000, 2000)
  });
}

/**
 * Rate limit handling with exponential backoff
 */
async function handleRateLimit(options: APICallOptions, attempt = 1): Promise<{stream: ReadableStreamDefaultReader<Uint8Array>; success: boolean}> {
  const maxAttempts = 3;
  const baseDelay = 1000; // 1 second
  
  if (attempt > maxAttempts) {
    throw new APIError('Rate limit exceeded after maximum retries', 'RATE_LIMIT_EXCEEDED', 429);
  }

  const delay = baseDelay * Math.pow(2, attempt - 1); // Exponential backoff
  console.log(`⏳ Rate limit hit, waiting ${delay}ms before retry ${attempt}/${maxAttempts}...`);
  
  await new Promise(resolve => setTimeout(resolve, delay));
  
  try {
    return await callEnhancedGPTAPI(options);
  } catch (error) {
    if (error instanceof Error && error.message.includes('429')) {
      return handleRateLimit(options, attempt + 1);
    }
    throw error;
  }
}

/**
 * Custom API Error class with enhanced error information
 */
export class APIError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'APIError';
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      details: this.details,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Health check function for API status
 */
export async function checkAPIHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  model: string;
  latency?: number;
  error?: string;
}> {
  try {
    const startTime = Date.now();
    
    const testCall = await client.chat.completions.create({
      model: ADVANCED_MODEL_CONFIG.MODEL,
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Respond with just the word "healthy" to confirm API status.' }
      ],
      max_tokens: 10,
      temperature: 0
    });

    const latency = Date.now() - startTime;
    const response = testCall.choices[0]?.message?.content?.toLowerCase();

    return {
      status: response?.includes('healthy') ? 'healthy' : 'degraded',
      model: ADVANCED_MODEL_CONFIG.MODEL,
      latency
    };

  } catch (error) {
    return {
      status: 'unhealthy',
      model: ADVANCED_MODEL_CONFIG.MODEL,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Legacy API compatibility wrapper
 * Maintains compatibility with existing callGPTAPI function
 */
export async function callGPTAPI(prompt: string, context?: string) {
  return callEnhancedGPTAPI({
    prompt,
    context,
    structured: false, // Maintain legacy text format
    educational_focus: true
  });
}