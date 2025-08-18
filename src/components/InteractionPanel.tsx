'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { callGPTAPI } from '@/utils/api';
import { openProblemInPopup } from '@/utils/problemPopup';
import { Send, Loader2, BookOpen, Copy } from 'lucide-react';
import { 
  generateMultipleChoicePrompt, 
  generateShortAnswerPrompt, 
  generateEssayPrompt,
  generateSimilarQuestionPrompt,
  type PromptConfig 
} from '@/utils/promptTemplates';

// Import enhanced markdown renderer
import EnhancedMarkdownRenderer from './EnhancedMarkdownRenderer';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  correctAnswer?: string;
}

type QuestionType = 'multiple-choice' | 'short-answer' | 'essay';

// 상수 분리
const DIFFICULTY_MAP = {
  '하': 'Easy' as const,
  '중': 'Medium' as const,
  '상': 'Hard' as const
};

const QUESTION_TYPE_MAP = {
  '객관식': 'multiple-choice' as const,
  '단답형': 'short-answer' as const,
  '서술형': 'essay' as const
};

const SYMBOL_TO_LETTER = {
  '①': 'A', '②': 'B', '③': 'C', '④': 'D'
} as const;

export default function InteractionPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('중');
  const [questionType, setQuestionType] = useState('객관식');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [lastMessage, setLastMessage] = useState<Message | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const extractProblem = useCallback((content: string): { problem: string, type: QuestionType } => {
    const similarProblemMatch = content.match(/\[Similar Problem\]([\s\S]*?)(?=\[Answer\]|$)/);
    let problem = '';
    
    if (similarProblemMatch) {
      problem = similarProblemMatch[1]
        .replace(/Difficulty:.*\n/, '')
        .replace(/\*\*Question:\*\*\s*/, '')
        .trim();
    } else {
      problem = content.split('\n\n')[0];
    }

    const hasMultipleChoice = problem.match(/[①②③④⑤]|[A-D]\)|[\(（]([A-D]|[1-5])[\)）]|\b[A-D]\./);
    const hasExplainKeyword = problem.toLowerCase().includes('explain') || 
                             problem.toLowerCase().includes('describe') || 
                             problem.toLowerCase().includes('discuss');

    const type: QuestionType = hasMultipleChoice ? 'multiple-choice' : 
                              hasExplainKeyword ? 'essay' : 'short-answer';

    return { problem, type };
  }, []);

  // 메모이제이션된 난이도 변환
  const difficultyInEnglish = useMemo(() => 
    DIFFICULTY_MAP[difficulty as keyof typeof DIFFICULTY_MAP] || difficulty, 
    [difficulty]
  );

  const generateSimilarQuestion = async () => {
    if (!lastMessage || isLoading) return;

    setIsLoading(true);
    let fullResponse = '';
    let responseComplete = false;
    let extractedAnswer = '';

    // Create enhanced context with chat memory
    const recentContext = messages
      .slice(-3) // Get last 3 messages for context
      .map(msg => `[${msg.role}]: ${msg.content}`)
      .join('\n\n');

    // Create enhanced context-aware prompt
    const contextualPrompt = `${generateSimilarQuestionPrompt(lastMessage.content)}

**Chat Context for Better Understanding**:
${recentContext}

**Additional Context Instructions**:
- Consider the conversation flow and user's learning progression
- Maintain consistency with previously discussed mathematical concepts
- Adapt difficulty based on user's demonstrated understanding level
- Ensure the similar problem builds upon or reinforces recent learning
- Current difficulty setting: ${difficultyInEnglish}
- Current question type preference: ${QUESTION_TYPE_MAP[questionType as keyof typeof QUESTION_TYPE_MAP]}

**Enhanced Generation Guidelines**:
1. **Contextual Relevance**: Use insights from recent conversation
2. **Progressive Learning**: Slightly adjust complexity based on user interaction patterns
3. **Concept Reinforcement**: Strengthen understanding of concepts mentioned in recent messages
4. **Variety**: Introduce slight variations while maintaining core learning objectives

Generate the similar problem following the standard format, incorporating this conversational context for maximum educational benefit.`;

    const prompt = contextualPrompt;

    try {
      const { stream } = await callGPTAPI(prompt);

      while (!responseComplete) {
        const { done, value } = await stream.read();
        
        if (done) {
          responseComplete = true;
          break;
        }

        const text = new TextDecoder().decode(value);
        fullResponse += text;

        // Extract answer when available
        const answerMatch = fullResponse.match(/\[Answer\]([\s\S]*?)(?=\[Solution Process\]|$)/);
        if (answerMatch && answerMatch[1]) {
          const answerText = answerMatch[1].trim();
          const multipleChoiceMatch = answerText.match(/Correct Answer:\s*([①②③④]|[A-D])/i);
          if (multipleChoiceMatch) {
            extractedAnswer = multipleChoiceMatch[1];
            // Convert Korean numbers to letters if needed
            extractedAnswer = SYMBOL_TO_LETTER[extractedAnswer as keyof typeof SYMBOL_TO_LETTER] || extractedAnswer;
          } else {
            extractedAnswer = answerText.replace(/Correct Answer:\s*/i, '').trim();
          }
        }

        // Check if we have a complete response
        if (fullResponse.includes('[Teaching Tips]')) {
          responseComplete = true;
          break;
        }

        // Update messages with current progress
        setMessages(prev => {
          const newMessages = [...prev];
          if (newMessages[newMessages.length - 1]?.role === 'assistant') {
            newMessages[newMessages.length - 1].content = fullResponse;
          } else {
            newMessages.push({ role: 'assistant', content: fullResponse });
          }
          return newMessages;
        });
      }

      // Final update with complete response and store the answer
      setMessages(prev => {
        const newMessages = [...prev];
        if (newMessages[newMessages.length - 1]?.role === 'assistant') {
          newMessages[newMessages.length - 1].content = fullResponse;
          // Store the extracted answer with the message
          newMessages[newMessages.length - 1].correctAnswer = extractedAnswer;
        } else {
          newMessages.push({ 
            role: 'assistant', 
            content: fullResponse,
            correctAnswer: extractedAnswer 
          });
        }
        return newMessages;
      });

    } catch (error) {
      console.error('Error generating similar question:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error while generating a similar question.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // 한국어 질문 유형을 영어로 매핑
    const questionTypeEng = QUESTION_TYPE_MAP[questionType as keyof typeof QUESTION_TYPE_MAP];

    // Create prompt configuration
    const promptConfig: PromptConfig = {
      difficulty: difficultyInEnglish as 'Easy' | 'Medium' | 'Hard',
      questionType: questionTypeEng,
      topic: input.length > 50 ? input.substring(0, 50) + '...' : input
    };

    // Generate optimized prompt using new templates
    let prompt = '';
    if (questionTypeEng === 'multiple-choice') {
      prompt = generateMultipleChoicePrompt(input, promptConfig);
    } else if (questionTypeEng === 'short-answer') {
      prompt = generateShortAnswerPrompt(input, promptConfig);
    } else {
      prompt = generateEssayPrompt(input, promptConfig);
    }

    try {
      const { stream } = await callGPTAPI(prompt);
      let fullResponse = '';

      while (true) {
        const { done, value } = await stream.read();
        if (done) break;

        const text = new TextDecoder().decode(value);
        fullResponse += text;

        setMessages(prev => {
          const newMessages = [...prev];
          if (newMessages[newMessages.length - 1]?.role === 'assistant') {
            newMessages[newMessages.length - 1].content = fullResponse;
          } else {
            newMessages.push({ role: 'assistant', content: fullResponse });
          }
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, an error occurred.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-5 shadow-lg transform transition-all duration-200 hover:scale-[1.02] ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                  : 'bg-white border-2 border-gray-100 text-gray-900'
              }`}
            >
              {message.role === 'user' ? (
                <div className="whitespace-pre-wrap text-[15px] font-medium leading-relaxed">{message.content}</div>
              ) : (
                <EnhancedMarkdownRenderer 
                  content={message.content}
                  className="text-[15px] font-medium leading-relaxed"
                />
              )}
              {message.role === 'assistant' && (
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white hover:bg-blue-50 border-2 border-blue-200 text-blue-700 font-bold transform transition-all duration-200 hover:scale-105 hover:shadow-md"
                    onClick={() => {
                      const { problem, type } = extractProblem(message.content);
                      openProblemInPopup(problem, type);
                    }}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    View Problem
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white hover:bg-green-50 border-2 border-green-200 text-green-700 font-bold transform transition-all duration-200 hover:scale-105 hover:shadow-md"
                    onClick={() => {
                      setLastMessage(message);
                      generateSimilarQuestion();
                    }}
                    disabled={isLoading}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Generate Similar
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 bg-white shadow-lg">
        <div className="flex gap-4 mb-4">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-800 transition-all duration-200 hover:border-blue-400"
          >
            <option value="하">Easy</option>
            <option value="중">Medium</option>
            <option value="상">Hard</option>
          </select>
          <select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value)}
            className="p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-800 transition-all duration-200 hover:border-blue-400"
          >
            <option value="객관식">Multiple Choice</option>
            <option value="단답형">Short Answer</option>
            <option value="서술형">Essay</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-800 transition-all duration-200 hover:border-blue-400"
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            disabled={isLoading}
            className={`px-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-xl transform transition-all duration-200 hover:scale-105 hover:shadow-lg ${isLoading ? 'opacity-50' : ''}`}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}