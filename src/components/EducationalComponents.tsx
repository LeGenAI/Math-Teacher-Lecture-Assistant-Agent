'use client';

import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  ChevronDown,
  ChevronUp,
  Zap,
  Star,
  AlertCircle,
  HelpCircle,
  Target,
  Trophy,
  Brain
} from 'lucide-react';

// Mathematical Expression Component with LaTeX-style rendering
interface MathExpressionProps {
  expression: string;
  inline?: boolean;
  copyable?: boolean;
}

export function MathExpression({ expression, inline = false, copyable = true }: MathExpressionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!copyable) return;
    
    try {
      await navigator.clipboard.writeText(expression);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy expression:', error);
    }
  };

  return (
    <span className={`math-expression ${inline ? 'inline' : 'block'} ${copyable ? 'copyable' : ''}`}>
      <span className="expression-text">{expression}</span>
      {copyable && (
        <button
          onClick={handleCopy}
          className="copy-btn"
          title="Copy expression"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        </button>
      )}
      
      <style jsx>{`
        .math-expression {
          position: relative;
          display: ${inline ? 'inline-flex' : 'flex'};
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          border: 1px solid #bae6fd;
          border-radius: 8px;
          padding: ${inline ? '4px 8px' : '12px 16px'};
          font-family: 'Computer Modern', 'Times New Roman', serif;
          font-size: ${inline ? '0.95em' : '1.1em'};
          color: #0369a1;
          margin: ${inline ? '0 2px' : '8px 0'};
          transition: all 0.3s ease;
        }

        .math-expression.copyable:hover {
          background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
          border-color: #0ea5e9;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }

        .expression-text {
          flex: 1;
          font-weight: 500;
        }

        .copy-btn {
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          padding: 4px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .copy-btn:hover {
          background: white;
          border-color: #0ea5e9;
          color: #0ea5e9;
        }
      `}</style>
    </span>
  );
}

// Interactive Problem Display Component
interface ProblemDisplayProps {
  problem: string;
  type: 'multiple-choice' | 'short-answer' | 'essay';
  options?: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  onAnswerSelect?: (answer: string) => void;
  showAnswer?: boolean;
  correctAnswer?: string;
}

export function InteractiveProblem({ 
  problem, 
  type, 
  options = [], 
  difficulty, 
  onAnswerSelect,
  showAnswer = false,
  correctAnswer 
}: ProblemDisplayProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(true);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'Medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
    onAnswerSelect?.(answer);
  };

  return (
    <div className="interactive-problem">
      {/* Problem Header */}
      <div className="problem-header">
        <div className="header-content">
          <div className="problem-type">
            <Target className="h-5 w-5" />
            <span>{type === 'multiple-choice' ? 'Multiple Choice' : type === 'short-answer' ? 'Short Answer' : 'Essay Question'}</span>
          </div>
          <div className={`difficulty-badge ${getDifficultyColor(difficulty)}`}>
            <Star className="h-4 w-4" />
            <span>{difficulty}</span>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="expand-btn"
        >
          {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>
      </div>

      {/* Problem Content */}
      {isExpanded && (
        <div className="problem-content">
          <div className="problem-text">
            {problem}
          </div>

          {/* Answer Options for Multiple Choice */}
          {type === 'multiple-choice' && options.length > 0 && (
            <div className="answer-options">
              {options.map((option, index) => {
                const optionLabel = String.fromCharCode(65 + index); // A, B, C, D
                const isSelected = selectedAnswer === optionLabel;
                const isCorrect = showAnswer && correctAnswer === optionLabel;
                
                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(optionLabel)}
                    className={`option-button ${isSelected ? 'selected' : ''} ${isCorrect ? 'correct' : ''}`}
                  >
                    <div className="option-label">{optionLabel}</div>
                    <div className="option-text">{option}</div>
                    {isCorrect && <Check className="h-5 w-5 text-green-600" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Answer Input for Short Answer */}
          {type === 'short-answer' && (
            <div className="answer-input-section">
              <input
                type="text"
                placeholder="Enter your answer..."
                value={selectedAnswer}
                onChange={(e) => handleAnswerSelect(e.target.value)}
                className="answer-input"
              />
              {showAnswer && correctAnswer && (
                <div className="correct-answer-display">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Correct answer: {correctAnswer}</span>
                </div>
              )}
            </div>
          )}

          {/* Essay Response Area */}
          {type === 'essay' && (
            <div className="essay-section">
              <textarea
                placeholder="Write your detailed response here..."
                value={selectedAnswer}
                onChange={(e) => handleAnswerSelect(e.target.value)}
                className="essay-textarea"
                rows={6}
              />
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .interactive-problem {
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: 20px;
          margin: 16px 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease;
        }

        .interactive-problem:hover {
          border-color: #3b82f6;
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.1);
        }

        .problem-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .header-content {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .problem-type {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: #374151;
        }

        .difficulty-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border: 1px solid;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .expand-btn {
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .expand-btn:hover {
          background: #e5e7eb;
          border-color: #9ca3af;
        }

        .problem-content {
          animation: fadeInUp 0.3s ease;
        }

        .problem-text {
          font-size: 1.1rem;
          line-height: 1.7;
          color: #374151;
          margin-bottom: 20px;
          padding: 16px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 8px;
          border-left: 4px solid #3b82f6;
        }

        .answer-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .option-button {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
        }

        .option-button:hover {
          border-color: #3b82f6;
          background: #eff6ff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
        }

        .option-button.selected {
          border-color: #3b82f6;
          background: #dbeafe;
        }

        .option-button.correct {
          border-color: #10b981;
          background: #d1fae5;
        }

        .option-label {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #374151;
        }

        .option-button.selected .option-label {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

        .option-button.correct .option-label {
          background: #10b981;
          color: white;
          border-color: #10b981;
        }

        .option-text {
          flex: 1;
          font-size: 1rem;
          color: #374151;
        }

        .answer-input-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .answer-input {
          padding: 16px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .answer-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .correct-answer-display {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: #d1fae5;
          border: 1px solid #10b981;
          border-radius: 8px;
          color: #065f46;
          font-weight: 500;
        }

        .essay-textarea {
          width: 100%;
          padding: 16px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 1rem;
          font-family: inherit;
          resize: vertical;
          min-height: 120px;
          transition: all 0.3s ease;
        }

        .essay-textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 640px) {
          .problem-header {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }

          .header-content {
            justify-content: space-between;
          }

          .option-button {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .option-label {
            align-self: flex-start;
          }
        }
      `}</style>
    </div>
  );
}

// Teaching Insight Component
interface TeachingInsightProps {
  type: 'tip' | 'warning' | 'concept' | 'strategy';
  title: string;
  content: string;
  expandable?: boolean;
}

export function TeachingInsight({ type, title, content, expandable = false }: TeachingInsightProps) {
  const [isExpanded, setIsExpanded] = useState(!expandable);

  const getInsightStyle = (insightType: string) => {
    switch (insightType) {
      case 'tip':
        return {
          icon: <Zap className="h-5 w-5" />,
          colors: 'text-blue-700 bg-blue-50 border-blue-200',
          accentColor: '#3b82f6'
        };
      case 'warning':
        return {
          icon: <AlertCircle className="h-5 w-5" />,
          colors: 'text-amber-700 bg-amber-50 border-amber-200',
          accentColor: '#f59e0b'
        };
      case 'concept':
        return {
          icon: <Brain className="h-5 w-5" />,
          colors: 'text-purple-700 bg-purple-50 border-purple-200',
          accentColor: '#8b5cf6'
        };
      case 'strategy':
        return {
          icon: <Trophy className="h-5 w-5" />,
          colors: 'text-green-700 bg-green-50 border-green-200',
          accentColor: '#10b981'
        };
      default:
        return {
          icon: <HelpCircle className="h-5 w-5" />,
          colors: 'text-gray-700 bg-gray-50 border-gray-200',
          accentColor: '#6b7280'
        };
    }
  };

  const style = getInsightStyle(type);

  return (
    <div className={`teaching-insight ${style.colors}`}>
      <div className="insight-header">
        <div className="header-content">
          {style.icon}
          <h4>{title}</h4>
        </div>
        {expandable && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="expand-toggle"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        )}
      </div>
      
      {isExpanded && (
        <div className="insight-content">
          {content}
        </div>
      )}

      <style jsx>{`
        .teaching-insight {
          border: 1px solid;
          border-radius: 12px;
          padding: 16px;
          margin: 12px 0;
          position: relative;
          transition: all 0.3s ease;
        }

        .teaching-insight::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: ${style.accentColor};
          border-radius: 12px 12px 0 0;
        }

        .teaching-insight:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }

        .insight-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: ${expandable && !isExpanded ? '0' : '12px'};
        }

        .header-content {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-content h4 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 600;
        }

        .expand-toggle {
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(0, 0, 0, 0.1);
          border-radius: 6px;
          padding: 4px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .expand-toggle:hover {
          background: rgba(255, 255, 255, 0.9);
        }

        .insight-content {
          font-size: 1rem;
          line-height: 1.6;
          animation: expandContent 0.3s ease;
        }

        @keyframes expandContent {
          from {
            opacity: 0;
            max-height: 0;
          }
          to {
            opacity: 1;
            max-height: 200px;
          }
        }
      `}</style>
    </div>
  );
}

// Progress Indicator Component for Multi-step Solutions
interface ProgressStepProps {
  steps: Array<{
    title: string;
    content: string;
    completed: boolean;
  }>;
  currentStep?: number;
}

export function ProgressSteps({ steps, currentStep = 0 }: ProgressStepProps) {
  return (
    <div className="progress-steps">
      {steps.map((step, index) => (
        <div key={index} className={`step-item ${index <= currentStep ? 'completed' : 'pending'}`}>
          <div className="step-indicator">
            <div className="step-number">
              {index <= currentStep ? (
                <Check className="h-4 w-4" />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>
            {index < steps.length - 1 && <div className="step-connector" />}
          </div>
          
          <div className="step-content">
            <h5 className="step-title">{step.title}</h5>
            <div className="step-description">{step.content}</div>
          </div>
        </div>
      ))}

      <style jsx>{`
        .progress-steps {
          padding: 20px 0;
        }

        .step-item {
          display: flex;
          gap: 16px;
          position: relative;
          margin-bottom: 24px;
          transition: all 0.3s ease;
        }

        .step-item.completed {
          opacity: 1;
        }

        .step-item.pending {
          opacity: 0.6;
        }

        .step-indicator {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex-shrink: 0;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .step-item.completed .step-number {
          background: #10b981;
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .step-item.pending .step-number {
          background: #f3f4f6;
          color: #6b7280;
          border: 2px solid #d1d5db;
        }

        .step-connector {
          width: 2px;
          height: 24px;
          margin-top: 8px;
          transition: all 0.3s ease;
        }

        .step-item.completed .step-connector {
          background: #10b981;
        }

        .step-item.pending .step-connector {
          background: #d1d5db;
        }

        .step-content {
          flex: 1;
          padding-top: 4px;
        }

        .step-title {
          margin: 0 0 8px 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #374151;
        }

        .step-description {
          color: #6b7280;
          line-height: 1.6;
        }

        .step-item.completed .step-title {
          color: #065f46;
        }

        .step-item.completed .step-description {
          color: #047857;
        }
      `}</style>
    </div>
  );
}