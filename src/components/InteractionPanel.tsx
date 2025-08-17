'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { callGPTAPI } from '@/utils/api';
import { openProblemInPopup } from '@/utils/problemPopup';
import { Send, Loader2, BookOpen, Copy } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  correctAnswer?: string;
}

export default function InteractionPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('중');
  const [questionType, setQuestionType] = useState('객관식');
  const [isSimilarQuestion, setIsSimilarQuestion] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [lastMessage, setLastMessage] = useState<Message | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const extractProblem = (content: string): { problem: string, type: 'multiple-choice' | 'short-answer' | 'essay' } => {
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

    const type = hasMultipleChoice ? 'multiple-choice' : 
                hasExplainKeyword ? 'essay' : 'short-answer';

    return { problem, type };
  };

  const getDifficultyInEnglish = (difficulty: string) => {
    const difficultyMap: { [key: string]: string } = {
      '하': 'Easy',
      '중': 'Medium',
      '상': 'Hard'
    };
    return difficultyMap[difficulty] || difficulty;
  };

  const generateSimilarQuestion = async () => {
    if (!lastMessage || isLoading) return;

    setIsLoading(true);
    let fullResponse = '';
    let responseComplete = false;
    let extractedAnswer = '';

    const prompt = `Generate a similar math problem with the same difficulty level and type as this one:
${lastMessage.content}`;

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
            const symbolToLetter: { [key: string]: string } = {
              '①': 'A', '②': 'B', '③': 'C', '④': 'D'
            };
            extractedAnswer = symbolToLetter[extractedAnswer] || extractedAnswer;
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

    // Map Korean question types to English
    const questionTypeMap: { [key: string]: string } = {
      '객관식': 'multiple-choice',
      '단답형': 'short-answer',
      '서술형': 'essay'
    };
    const questionTypeEng = questionTypeMap[questionType];

    let prompt = '';
    if (questionTypeEng === 'multiple-choice') {
      prompt = `Generate a multiple-choice math problem similar to this: "${input}"
Format the response exactly as follows:
[Similar Problem]
Difficulty: ${getDifficultyInEnglish(difficulty)}
<Write a clear question>
① <option1>
② <option2>
③ <option3>
④ <option4>

[Answer]
Correct Answer: <Write the correct option number and value, e.g., "② 750">

[Solution Process]
<Explain the solution step by step>

[Teaching Tips]
<Write teaching tips>`;
    } else if (questionTypeEng === 'short-answer') {
      prompt = `Generate a short-answer math problem similar to this: "${input}"
The problem should require only a single numeric answer.
Format the response exactly as follows:
[Similar Problem]
Difficulty: ${getDifficultyInEnglish(difficulty)}
<Write a clear question that requires a numeric answer>

[Answer]
<Write only the numeric answer, e.g., "120">

[Solution Process]
<Explain the solution step by step>

[Teaching Tips]
<Write teaching tips>`;
    } else {
      prompt = `Generate an essay-type math problem similar to this: "${input}"
Format the response exactly as follows:
[Similar Problem]
Difficulty: ${getDifficultyInEnglish(difficulty)}
<Write a question that requires explanation>

[Answer]
<Write a model answer>

[Solution Process]
<Explain the solution approach>

[Teaching Tips]
<Write teaching tips>`;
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
              <div className="whitespace-pre-wrap text-[15px] font-medium leading-relaxed">{message.content}</div>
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