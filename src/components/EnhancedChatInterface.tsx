'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Loader2, BookOpen, Sparkles, Settings, RefreshCw } from 'lucide-react';

// Import our new enhanced components
import EnhancedMarkdownRenderer from './EnhancedMarkdownRenderer';
import { 
  MathExpression, 
  InteractiveProblem, 
  TeachingInsight,
  ProgressSteps 
} from './EducationalComponents';

// Import modern API functions
// import { callEnhancedGPTAPI, APIError } from '@/utils/modernGPTAPI';

// Define EducationalResponse interface locally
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
    assessment_criteria?: {
      rubric_points: Array<{
        criterion: string;
        description: string;
      }>;
    };
    differentiation?: {
      supports?: string[];
      extensions?: string[];
    };
  };
}
import { 
  generateStructuredEducationalPrompt,
  ModernPromptConfig 
} from '@/utils/modernPromptTemplates';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  structuredContent?: EducationalResponse;
  timestamp: Date;
  id: string;
  correctAnswer?: string;
}

interface EnhancedChatSettings {
  structuredOutput: boolean;
  reasoningLevel: 'low' | 'medium' | 'high';
  visualEnhancements: boolean;
  autoTranslation: boolean;
  mathRendering: boolean;
}

type QuestionType = 'multiple-choice' | 'short-answer' | 'essay' | 'problem-solving';
type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export default function EnhancedChatInterface() {
  // State management
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium');
  const [questionType, setQuestionType] = useState<QuestionType>('multiple-choice');
  const [settings, setSettings] = useState<EnhancedChatSettings>({
    structuredOutput: true,
    reasoningLevel: 'medium',
    visualEnhancements: true,
    autoTranslation: false,
    mathRendering: true
  });
  const [showSettings, setShowSettings] = useState(false);
  const [lastMessage, setLastMessage] = useState<Message | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Enhanced message generation
  const generateEnhancedResponse = async (userInput: string, context?: string) => {
    setIsLoading(true);
    let fullResponse = '';
    let structuredData: EducationalResponse | null = null;
    let streamingContent = '';

    try {
      // Create modern prompt configuration
      const promptConfig: ModernPromptConfig = {
        difficulty,
        questionType,
        topic: userInput.length > 50 ? userInput.substring(0, 50) + '...' : userInput,
        structuredOutput: settings.structuredOutput,
        reasoningDepth: settings.reasoningLevel === 'low' ? 'surface' : 
                       settings.reasoningLevel === 'high' ? 'expert' : 'deep',
        visualAids: settings.visualEnhancements,
        culturalContext: 'korean'
      };

      // Generate enhanced prompt
      const prompt = generateStructuredEducationalPrompt(userInput, promptConfig);

      // Call API with streaming
      const response = await fetch('/api/gpt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          context,
          structured: settings.structuredOutput,
          reasoning_level: settings.reasoningLevel,
          educational_focus: true
        }),
      });

      if (!response.ok) {
        throw new Error(`API call failed with status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body available');
      }

      const stream = response.body.getReader();
      const decoder = new TextDecoder();

      // Process streaming response
      while (true) {
        const { done, value } = await stream.read();
        
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            
            if (data.type === 'progress') {
              streamingContent += data.content || '';
              
              // Update messages with streaming content
              setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                
                if (lastMessage && lastMessage.role === 'assistant') {
                  lastMessage.content = streamingContent;
                  if (data.structured) {
                    lastMessage.structuredContent = data.structured;
                  }
                } else {
                  newMessages.push({
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: streamingContent,
                    structuredContent: data.structured,
                    timestamp: new Date()
                  });
                }
                
                return newMessages;
              });
            } else if (data.type === 'complete') {
              fullResponse = data.content;
              structuredData = data.structured;
              
              // Final update with complete response
              setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                
                if (lastMessage && lastMessage.role === 'assistant') {
                  lastMessage.content = fullResponse;
                  lastMessage.structuredContent = structuredData || undefined;
                  
                  // Extract correct answer if available
                  if (structuredData?.sections?.answer?.correct_answer) {
                    lastMessage.correctAnswer = structuredData.sections.answer.correct_answer;
                  }
                }
                
                return newMessages;
              });
              break;
            }
          } catch {
            // Continue processing if JSON parse fails
            continue;
          }
        }
      }

    } catch (error) {
      console.error('Enhanced API Error:', error);
      
      // Enhanced error handling
      let errorMessage = 'Sorry, I encountered an error while processing your request.';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      setMessages(prev => [...prev, { 
        id: Date.now().toString(),
        role: 'assistant', 
        content: errorMessage,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    // Generate response with context from recent messages
    const context = messages.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n');
    await generateEnhancedResponse(currentInput, context);
  };

  // Generate similar question
  const generateSimilarQuestion = async () => {
    if (!lastMessage || isLoading) return;

    const prompt = `Based on this educational content, generate a similar problem with the same mathematical concepts but different context and numbers:\n\n${lastMessage.content}`;
    
    await generateEnhancedResponse(prompt);
  };

  // Render enhanced message content
  const renderMessageContent = (message: Message) => {
    if (message.role === 'user') {
      return (
        <div className="user-message-content">
          {message.content}
        </div>
      );
    }

    // Assistant message with enhanced rendering
    if (settings.structuredOutput && message.structuredContent) {
      return renderStructuredContent(message.structuredContent);
    }

    // Fallback to enhanced markdown rendering
    return (
      <EnhancedMarkdownRenderer 
        content={message.content}
        className="assistant-message-content"
      />
    );
  };

  // Render structured educational content
  const renderStructuredContent = (structuredData: EducationalResponse) => {
    const sections = structuredData?.sections || {};
    
    return (
      <div className="structured-content">
        {/* Problem Section */}
        {sections.problem && (
          <InteractiveProblem
            problem={sections.problem.content}
            type={sections.problem.type}
            options={sections.problem.options || []}
            difficulty={sections.problem.difficulty}
            showAnswer={false}
            correctAnswer={sections.answer?.correct_answer}
          />
        )}

        {/* Answer Section */}
        {sections.answer && (
          <div className="answer-section">
            <div className="section-header">
              <h3>✅ Correct Answer</h3>
            </div>
            <div className="answer-content">
              <MathExpression 
                expression={sections.answer.correct_answer}
                copyable={true}
              />
              <p>{sections.answer.explanation}</p>
            </div>
          </div>
        )}

        {/* Solution Steps */}
        {sections.solution?.steps && (
          <div className="solution-section">
            <ProgressSteps 
              steps={sections.solution.steps.map((step) => ({
                title: step.title,
                content: step.content + (step.math_expression ? `\n\n${step.math_expression}` : ''),
                completed: true
              }))}
              currentStep={sections.solution.steps.length - 1}
            />
          </div>
        )}

        {/* Teaching Tips */}
        {sections.teaching_tips?.tips && (
          <div className="tips-section">
            {sections.teaching_tips.tips.map((tip, index) => (
              <TeachingInsight
                key={index}
                type={tip.type as "concept" | "strategy" | "warning" | "tip"}
                title={`${tip.type.charAt(0).toUpperCase() + tip.type.slice(1)} Insight`}
                content={tip.content}
                expandable={true}
              />
            ))}
          </div>
        )}

        {/* Assessment Criteria */}
        {sections.assessment_criteria?.rubric_points && (
          <div className="assessment-section">
            <div className="section-header">
              <h3>📊 Assessment Criteria</h3>
            </div>
            <div className="rubric-points">
              {sections.assessment_criteria.rubric_points.map((point, index) => (
                <div key={index} className="rubric-item">
                  <strong>{point.criterion}:</strong> {point.description}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Differentiation Support */}
        {sections.differentiation && (
          <div className="differentiation-section">
            <div className="section-header">
              <h3>🎯 Differentiation Support</h3>
            </div>
            
            {sections.differentiation.supports && (
              <div className="supports">
                <h4>💪 Learning Supports:</h4>
                <ul>
                  {sections.differentiation.supports.map((support: string, index: number) => (
                    <li key={index}>{support}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {sections.differentiation.extensions && (
              <div className="extensions">
                <h4>🚀 Challenge Extensions:</h4>
                <ul>
                  {sections.differentiation.extensions.map((extension: string, index: number) => (
                    <li key={index}>{extension}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="enhanced-chat-interface">
      {/* Header with Settings */}
      <div className="chat-header">
        <div className="header-content">
          <div className="title">
            <Sparkles className="h-6 w-6 text-blue-600" />
            <h2>Enhanced AI Math Teacher</h2>
            <span className="model-badge">GPT-4.1</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            className="settings-btn"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="settings-panel">
            <div className="settings-grid">
              <div className="setting-item">
                <label>Structured Output:</label>
                <input
                  type="checkbox"
                  checked={settings.structuredOutput}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    structuredOutput: e.target.checked
                  }))}
                />
              </div>
              
              <div className="setting-item">
                <label>Reasoning Level:</label>
                <select
                  value={settings.reasoningLevel}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    reasoningLevel: e.target.value as 'low' | 'medium' | 'high'
                  }))}
                >
                  <option value="low">Low (Fast)</option>
                  <option value="medium">Medium (Balanced)</option>
                  <option value="high">High (Thorough)</option>
                </select>
              </div>

              <div className="setting-item">
                <label>Visual Enhancements:</label>
                <input
                  type="checkbox"
                  checked={settings.visualEnhancements}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    visualEnhancements: e.target.checked
                  }))}
                />
              </div>

              <div className="setting-item">
                <label>Math Rendering:</label>
                <input
                  type="checkbox"
                  checked={settings.mathRendering}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    mathRendering: e.target.checked
                  }))}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <Sparkles className="h-12 w-12 text-blue-500 mb-4" />
            <h3>Welcome to Enhanced AI Math Teacher</h3>
            <p>Experience advanced GPT-4.1 capabilities with structured educational content, visual enhancements, and interactive problem solving.</p>
            <div className="feature-highlights">
              <span className="feature">🧮 Advanced Math Reasoning</span>
              <span className="feature">🎨 Visual Learning Aids</span>
              <span className="feature">📊 Structured Content</span>
              <span className="feature">🎯 Korean Curriculum Aligned</span>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.role}`}
            >
              <div className="message-content">
                {renderMessageContent(message)}
              </div>
              
              {/* Assistant message actions */}
              {message.role === 'assistant' && !isLoading && (
                <div className="message-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLastMessage(message)}
                    className="action-btn"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Use as Reference
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateSimilarQuestion}
                    className="action-btn"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate Similar
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="input-form">
        <div className="form-controls">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            className="control-select"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          
          <select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value as QuestionType)}
            className="control-select"
          >
            <option value="multiple-choice">Multiple Choice</option>
            <option value="short-answer">Short Answer</option>
            <option value="essay">Essay</option>
            <option value="problem-solving">Problem Solving</option>
          </select>
        </div>

        <div className="input-container">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about mathematics... (Enhanced with GPT-4.1)"
            className="chat-input"
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="send-btn"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </form>

      <style jsx>{`
        .enhanced-chat-interface {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          font-family: 'SOGANG', 'Apple SD Gothic Neo', sans-serif;
        }

        .chat-header {
          background: white;
          border-bottom: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          z-index: 10;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
        }

        .title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .title h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
          color: #1f2937;
        }

        .model-badge {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .settings-panel {
          border-top: 1px solid #e2e8f0;
          padding: 16px 24px;
          background: #f8fafc;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .setting-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .setting-item label {
          font-weight: 500;
          color: #374151;
        }

        .setting-item select,
        .setting-item input[type="checkbox"] {
          padding: 4px 8px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          gap: 20px;
          display: flex;
          flex-direction: column;
        }

        .welcome-message {
          text-align: center;
          padding: 60px 40px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .welcome-message h3 {
          margin: 0 0 12px 0;
          font-size: 1.75rem;
          font-weight: 700;
          color: #1f2937;
        }

        .welcome-message p {
          color: #6b7280;
          font-size: 1.1rem;
          line-height: 1.6;
          margin: 0 0 24px 0;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .feature-highlights {
          display: flex;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .feature {
          background: #eff6ff;
          color: #1d4ed8;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .message {
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: slideIn 0.3s ease;
        }

        .message.user {
          align-items: flex-end;
        }

        .message.assistant {
          align-items: flex-start;
        }

        .message.user .message-content {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          padding: 16px 20px;
          border-radius: 20px 20px 4px 20px;
          max-width: 70%;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .message.assistant .message-content {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 20px 20px 20px 4px;
          padding: 20px;
          max-width: 85%;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .user-message-content {
          font-size: 1rem;
          line-height: 1.6;
        }

        .structured-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .section-header {
          margin-bottom: 12px;
        }

        .section-header h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1f2937;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .answer-section,
        .assessment-section,
        .differentiation-section {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
        }

        .answer-content {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .rubric-points {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .rubric-item {
          padding: 12px;
          background: white;
          border-radius: 8px;
          border-left: 4px solid #3b82f6;
        }

        .supports,
        .extensions {
          margin-top: 12px;
        }

        .supports h4,
        .extensions h4 {
          margin: 0 0 8px 0;
          color: #374151;
          font-weight: 600;
        }

        .supports ul,
        .extensions ul {
          margin: 0;
          padding-left: 20px;
        }

        .supports li,
        .extensions li {
          margin-bottom: 4px;
          color: #6b7280;
        }

        .message-actions {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }

        .action-btn {
          font-size: 0.875rem;
          transition: all 0.2s;
        }

        .action-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .input-form {
          background: white;
          border-top: 1px solid #e2e8f0;
          padding: 20px 24px;
          box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
        }

        .form-controls {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
        }

        .control-select {
          padding: 10px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-weight: 500;
          color: #374151;
          background: white;
          transition: all 0.2s;
        }

        .control-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .input-container {
          display: flex;
          gap: 12px;
        }

        .chat-input {
          flex: 1;
          padding: 16px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 500;
          color: #374151;
          background: white;
          transition: all 0.2s;
        }

        .chat-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .chat-input:disabled {
          background: #f9fafb;
          color: #9ca3af;
          cursor: not-allowed;
        }

        .send-btn {
          padding: 16px 20px;
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          border: none;
          border-radius: 12px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          min-width: 60px;
        }

        .send-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

        .send-btn:disabled {
          background: #d1d5db;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .messages-container {
            padding: 16px;
          }

          .message.user .message-content,
          .message.assistant .message-content {
            max-width: 95%;
          }

          .form-controls {
            flex-direction: column;
          }

          .input-container {
            flex-direction: column;
          }

          .feature-highlights {
            flex-direction: column;
            gap: 8px;
          }

          .settings-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}