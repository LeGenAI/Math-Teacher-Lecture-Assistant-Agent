'use client';

import React, { useMemo } from 'react';
import { 
  BookOpen, 
  CheckCircle, 
  Calculator,
  Award,
  Info
} from 'lucide-react';

interface EducationalSection {
  type: 'problem' | 'answer' | 'solution' | 'tips' | 'warning' | 'info' | 'example';
  title: string;
  content: string;
  icon?: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface EnhancedMarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Enhanced Markdown Renderer for Educational Content
 * Converts structured AI responses into visually appealing UI components
 */
export default function EnhancedMarkdownRenderer({ content, className = '' }: EnhancedMarkdownRendererProps) {
  
  const parsedSections = useMemo(() => {
    const sections: EducationalSection[] = [];
    
    // Define section patterns with their visual styling
    const sectionPatterns = [
      {
        pattern: /\[Similar Problem\]([\s\S]*?)(?=\[Answer\]|$)/,
        type: 'problem' as const,
        title: 'Similar Problem',
        icon: <BookOpen className="h-5 w-5" />,
        color: 'text-blue-700',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200'
      },
      {
        pattern: /\[Answer\]([\s\S]*?)(?=\[Solution Process\]|\[Teaching Tips\]|$)/,
        type: 'answer' as const,
        title: 'Correct Answer',
        icon: <CheckCircle className="h-5 w-5" />,
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200'
      },
      {
        pattern: /\[Solution Process\]([\s\S]*?)(?=\[Teaching Tips\]|$)/,
        type: 'solution' as const,
        title: 'Solution Process',
        icon: <Calculator className="h-5 w-5" />,
        color: 'text-purple-700',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200'
      },
      {
        pattern: /\[Teaching Tips\]([\s\S]*?)$/,
        type: 'tips' as const,
        title: 'Teaching Tips',
        icon: null,
        color: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200'
      }
    ];

    sectionPatterns.forEach(({ pattern, type, title, icon, color, bgColor, borderColor }) => {
      const match = content.match(pattern);
      if (match && match[1]) {
        sections.push({
          type,
          title,
          content: match[1].trim(),
          icon,
          color,
          bgColor,
          borderColor
        });
      }
    });

    // If no structured sections found, treat entire content as info
    if (sections.length === 0) {
      sections.push({
        type: 'info',
        title: 'AI Response',
        content: content.trim(),
        icon: <Info className="h-5 w-5" />,
        color: 'text-gray-700',
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200'
      });
    }

    return sections;
  }, [content]);

  // Enhanced content formatting functions
  const formatMathematicalContent = (text: string): string => {
    let formattedText = text;
    
    // Remove redundant prefixes and dash lines first
    formattedText = formattedText
      .replace(/^Difficulty:.*?Problem:\s*/i, '')
      .replace(/^Difficulty:.*?\*\*Problem\*\*:\s*/i, '')
      .replace(/^Difficulty:.*?\n/i, '')
      .replace(/^Problem:\s*/i, '')
      .replace(/^\*\*Problem\*\*:\s*/i, '')
      .replace(/^\*\*Correct Answer\*\*:\s*/i, '')
      .replace(/^Correct Answer:\s*/i, '')
      .replace(/^Answer:\s*/i, '')
      .replace(/^Step-by-step solution:\s*/i, '')
      .replace(/^Teaching Points:\s*/i, '')
      .replace(/^[—–‒-]+\s*/gm, '');
    
    // Apply safe markdown formatting
    formattedText = formattedText
      // Enhanced bold text support - use non-greedy matching
      .replace(/\*\*([^*]+?)\*\*/g, '<strong class="bold-text">$1</strong>')
      .replace(/__([^_]+?)__/g, '<strong class="bold-text">$1</strong>')
      // Enhanced italic text support - avoid conflicts with bold
      .replace(/\*([^*\s][^*]*?[^*\s])\*/g, '<em class="italic-text">$1</em>')
      .replace(/_([^_\s][^_]*?[^_\s])_/g, '<em class="italic-text">$1</em>')
      // Code formatting
      .replace(/`([^`]+)`/g, '<code class="math-expression">$1</code>')
      // Format fractions (only for standalone numbers)
      .replace(/\b(\d+)\/(\d+)\b/g, '<span class="fraction"><sup>$1</sup>/<sub>$2</sub></span>')
      // Format powers
      .replace(/(\w+)\^(\d+)/g, '$1<sup>$2</sup>')
      // Format subscripts  
      .replace(/(\w+)_(\d+)/g, '$1<sub>$2</sub>');
      
    return formattedText;
  };

  const formatProblemWithSubBox = (text: string): string => {
    // Remove metadata first
    const cleanText = text
      .replace(/^Difficulty:.*?Problem:\s*/i, '')
      .replace(/^Difficulty:.*?\*\*Problem\*\*:\s*/i, '')
      .replace(/^Difficulty:\s*\w+\s*\*\*Problem\*\*:\s*/i, '')
      .trim();
    
    // Split problem text and choices
    const parts = cleanText.split(/(?=[①②③④⑤]|(?:[A-D]\)))/);
    const mainProblem = parts[0].trim();
    let choices = '';
    
    if (parts.length > 1) {
      const choiceItems = parts.slice(1).map(part => {
        const trimmed = part.trim();
        return `<div class="choice-line">${trimmed}</div>`;
      }).join('');
      choices = `<div class="choices-subbox">${choiceItems}</div>`;
    }
    
    return `<div class="problem-subbox">${mainProblem}</div>${choices}`;
  };
  

  // Helper functions for parsing content into arrays
  const parseSteps = (text: string): Array<{number: string, title: string, content: string}> => {
    const stepPattern = /^\s*(\d+)\.?\s*([^\n]+?)(?:\n([^\n]*?))?(?=\n\s*\d+\.|$)/gm;
    const steps: Array<{number: string, title: string, content: string}> = [];
    let match;
    
    while ((match = stepPattern.exec(text)) !== null) {
      const title = match[2].replace(/\*\*/g, '').replace(/:$/, '').trim();
      const content = match[3] ? match[3].trim().replace(/^-\s*/, '').replace(/^[—–‒-]+\s*/, '') : '';
      
      steps.push({
        number: match[1],
        title: title,
        content: content
      });
    }
    
    // If no structured steps found, try alternative patterns
    if (steps.length === 0) {
      const alternativePattern = /^\s*(\d+)\s+([^\n]+)/gm;
      while ((match = alternativePattern.exec(text)) !== null) {
        steps.push({
          number: match[1],
          title: match[2].replace(/\*\*/g, '').replace(/:$/, '').trim(),
          content: ''
        });
      }
    }
    
    return steps;
  };

  const parseTips = (text: string): Array<string> => {
    // Remove metadata prefixes first
    const cleanText = text
      .replace(/^Teaching Points:\s*Key Concept:\s*/i, '')
      .replace(/^Teaching Points:\s*/i, '')
      .replace(/^Key Concept:\s*/i, '')
      .replace(/^Learning Strategy:\s*/i, '')
      .trim();
    
    // Split by different patterns
    let tips = cleanText.split(/:\s*(?=[A-Z])|\. (?=[A-Z][^.]*[a-z])/).filter(tip => tip.trim() && tip.length > 10);
    
    // If still only one tip, split by sentence endings or colons
    if (tips.length <= 1) {
      tips = cleanText.split(/\. (?=[A-Z])|:\s+/).filter(tip => tip.trim() && tip.length > 10);
    }
    
    // If still only one, return as single array
    if (tips.length <= 1) {
      return [cleanText];
    }
    
    return tips.map(tip => tip.trim()).filter(tip => tip.length > 0);
  };

  const renderSectionContent = (section: EducationalSection) => {
    // Only render basic content for sections that will have special sub-box handling
    if (section.type === 'answer' || section.type === 'problem' || section.type === 'solution' || section.type === 'tips') {
      return null; // These will be handled by special sub-box sections
    }

    let formattedContent = section.content;
    // Always apply basic mathematical content formatting first
    formattedContent = formatMathematicalContent(formattedContent);

    return (
      <div 
        className="section-content prose prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: formattedContent }}
      />
    );
  };

  return (
    <div className={`enhanced-markdown-renderer ${className}`}>
      {parsedSections.map((section, index) => (
        <div
          key={index}
          className={`section-container ${section.bgColor} ${section.borderColor} border-l-4 rounded-r-lg p-4 mb-4 shadow-sm transition-all duration-300 hover:shadow-md`}
        >
          {/* Section Header */}
          <div className={`section-header flex items-center gap-3 mb-3 ${section.color}`}>
            {section.icon && section.icon}
            <h3 className="font-bold text-lg m-0">{section.title}</h3>
          </div>
          
          {/* Section Content */}
          {renderSectionContent(section)}
          
          {/* Special handling for answer section */}
          {section.type === 'answer' && (
            <div className="answer-highlight mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-green-600" />
                <span className="text-lg font-bold text-green-800">
                  {/* Extract and display just the Korean symbol and clean answer */}
                  {(() => {
                    const cleanContent = section.content
                      .replace(/\*\*Correct Answer\*\*:\s*/gi, '')
                      .replace(/Correct Answer:\s*/gi, '')
                      .replace(/Answer:\s*/gi, '')
                      .replace(/Only.*?correct\./i, '')
                      .trim();
                    
                    const koreanSymbol = cleanContent.match(/[①②③④⑤]/);
                    if (koreanSymbol) {
                      const cleanAnswer = cleanContent
                        .replace(/[①②③④⑤]\s*/, '')
                        .trim();
                      return (
                        <span className="korean-answer-symbol">
                          {koreanSymbol[0]} {cleanAnswer}
                        </span>
                      );
                    }
                    return cleanContent;
                  })()} 
                </span>
              </div>
            </div>
          )}

          {/* Special sub-box handling for problem section */}
          {section.type === 'problem' && (
            <div className="problem-sub-highlight mt-3 p-4 bg-gradient-to-r from-blue-50 to-sky-50 rounded-lg border border-blue-200">
              <div className="problem-content">
                <div dangerouslySetInnerHTML={{ __html: formatProblemWithSubBox(section.content) }} />
              </div>
            </div>
          )}

          {/* Special sub-box handling for solution section - Multiple sub-boxes */}
          {section.type === 'solution' && (() => {
            const steps = parseSteps(section.content);
            
            return steps.map((step: {number: string, title: string, content: string}, index: number) => (
              <div key={index} className="solution-sub-highlight mt-3 p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3">
                  <div className="step-number-circle bg-purple-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                    {step.number}
                  </div>
                  <div className="step-content-wrapper flex-1">
                    <div className="step-title font-bold text-purple-800 mb-1" dangerouslySetInnerHTML={{ __html: formatMathematicalContent(step.title) }} />
                    {step.content && <div className="step-description text-purple-700 text-sm" dangerouslySetInnerHTML={{ __html: formatMathematicalContent(step.content) }} />}
                  </div>
                </div>
              </div>
            ));
          })()}

          {/* Special sub-box handling for tips section - Multiple sub-boxes */}
          {section.type === 'tips' && (() => {
            const tips = parseTips(section.content);
            
            return tips.map((tip: string, index: number) => (
              <div key={index} className="tips-sub-highlight mt-3 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg border border-amber-200">
                <div className="tips-content">
                  <div className="font-semibold text-amber-800" dangerouslySetInnerHTML={{ __html: formatMathematicalContent(tip.trim()) }} />
                </div>
              </div>
            ));
          })()}
        </div>
      ))}

      <style jsx>{`
        .enhanced-markdown-renderer {
          font-family: 'SOGANG', 'Apple SD Gothic Neo', sans-serif;
          line-height: 1.6;
        }

        .section-container {
          border-left-width: 6px;
          position: relative;
          overflow: hidden;
        }

        .section-container::before {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.05), transparent);
        }

        .section-header h3 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 700;
        }

        .section-content {
          color: #374151;
        }

        .section-content :global(.bold-text) {
          font-weight: 700;
          color: #1f2937;
        }

        .section-content :global(strong) {
          font-weight: 700;
          color: #1f2937;
        }

        .section-content :global(.italic-text) {
          font-style: italic;
          color: #4b5563;
        }

        .section-content :global(.math-expression) {
          background: rgba(99, 102, 241, 0.1);
          color: #4f46e5;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.9em;
          font-weight: 500;
        }

        .section-content :global(.code-block) {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 16px;
          margin: 12px 0;
          overflow-x: auto;
        }

        .section-content :global(.code-block code) {
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.9em;
          color: #374151;
          white-space: pre;
        }

        .section-content :global(.highlight-important) {
          background: linear-gradient(120deg, #fef3c7, #fbbf24);
          color: #92400e;
          padding: 2px 8px;
          border-radius: 6px;
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(251, 191, 36, 0.2);
        }

        .section-content :global(.highlight-key) {
          background: linear-gradient(120deg, #dbeafe, #3b82f6);
          color: #1e40af;
          padding: 2px 8px;
          border-radius: 6px;
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(59, 130, 246, 0.2);
        }

        .section-content :global(.math-operator) {
          font-weight: 700;
          color: #dc2626;
          background: rgba(220, 38, 38, 0.1);
          padding: 1px 4px;
          border-radius: 3px;
          margin: 0 2px;
        }

        .section-content :global(.fraction) {
          display: inline-block;
          text-align: center;
          vertical-align: middle;
          margin: 0 2px;
        }

        .section-content :global(.list-item),
        .section-content :global(.numbered-item),
        .section-content :global(.choice-item) {
          margin: 8px 0;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.7);
          border-radius: 6px;
          list-style: none;
          border-left: 3px solid #e5e7eb;
        }

        .section-content :global(.choice-line) {
          margin: 8px 0;
          padding: 8px 12px;
          color: #374151;
          font-size: 1rem;
          line-height: 1.6;
          background: rgba(255, 255, 255, 0.7);
          border-radius: 6px;
          border-left: 3px solid #3b82f6;
        }
        
        /* Sub-box styles for all sections */
        .section-content :global(.problem-subbox),
        .section-content :global(.tip-subbox),
        .section-content :global(.choices-subbox) {
          margin: 12px 0;
          padding: 16px;
          background: linear-gradient(to right, rgba(255, 255, 255, 0.9), rgba(248, 250, 252, 0.9));
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease;
        }
        
        .section-content :global(.problem-subbox:hover),
        .section-content :global(.tip-subbox:hover),
        .section-content :global(.choices-subbox:hover) {
          background: linear-gradient(to right, rgba(255, 255, 255, 1), rgba(248, 250, 252, 1));
          transform: translateY(-1px);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }
        
        .section-content :global(.tip-subbox.main-tip) {
          background: linear-gradient(to right, #fef3c7, #fde68a);
          border-color: #f59e0b;
          font-weight: 600;
        }
        
        .section-content :global(.choices-subbox) {
          background: linear-gradient(to right, #eff6ff, #dbeafe);
          border-color: #3b82f6;
        }

        .section-content :global(.step-item) {
          display: flex;
          gap: 16px;
          margin: 16px 0;
          padding: 16px;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 8px;
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        .section-content :global(.step-number) {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          background: #4f46e5;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 0.9rem;
        }

        .section-content :global(.step-content) {
          flex: 1;
        }

        .section-content :global(.step-title) {
          font-weight: 600;
          color: #374151;
          margin-bottom: 4px;
        }

        .section-content :global(.step-description) {
          color: #6b7280;
          font-size: 0.95rem;
        }

        /* Solution Steps using Answer Box Style */
        .section-content :global(.solution-steps) {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: 16px 0;
        }

        .section-content :global(.step-subbox) {
          margin: 12px 0;
          padding: 16px;
          background: linear-gradient(to right, #f3e8ff, #ede9fe);
          border: 1px solid #c4b5fd;
          border-radius: 12px;
          transition: all 0.2s ease;
          box-shadow: 0 1px 3px rgba(139, 92, 246, 0.1);
        }

        .section-content :global(.step-subbox:hover) {
          background: linear-gradient(to right, #f1e8ff, #ebe4ff);
          transform: translateY(-1px);
          box-shadow: 0 2px 6px rgba(139, 92, 246, 0.15);
        }

        .section-content :global(.step-number-circle) {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #8b5cf6, #a855f7);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 1rem;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
        }

        .section-content :global(.step-content-wrapper) {
          flex: 1;
        }

        .section-content :global(.step-title) {
          font-weight: 700;
          color: #6b46c1;
          font-size: 1.05rem;
          margin-bottom: 4px;
        }

        .section-content :global(.step-description) {
          color: #374151;
          font-size: 0.95rem;
          line-height: 1.5;
        }


        .answer-highlight,
        .problem-sub-highlight,
        .solution-sub-highlight,
        .tips-sub-highlight {
          cursor: pointer;
          transition: all 0.2s;
        }

        .answer-highlight:hover {
          background: linear-gradient(to right, #dcfce7, #d1fae5);
          transform: translateY(-1px);
        }

        .problem-sub-highlight:hover {
          background: linear-gradient(to right, #dbeafe, #bfdbfe);
          transform: translateY(-1px);
        }

        .solution-sub-highlight:hover {
          background: linear-gradient(to right, #f3e8ff, #e9d5ff);
          transform: translateY(-1px);
        }

        .tips-sub-highlight:hover {
          background: linear-gradient(to right, #fef3c7, #fde68a);
          transform: translateY(-1px);
        }

        .korean-answer-symbol {
          font-size: 1.2em;
          font-weight: 700;
          color: #059669;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        /* Responsive design */
        @media (max-width: 640px) {
          .section-container {
            padding: 12px;
            margin-bottom: 12px;
          }
          
          .section-header h3 {
            font-size: 1rem;
          }

          .section-content :global(.step-item) {
            flex-direction: column;
            gap: 8px;
          }

          .section-content :global(.step-number) {
            width: 24px;
            height: 24px;
            font-size: 0.8rem;
          }
        }

        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .section-content {
            color: #e5e7eb;
          }
          
          .section-content :global(.math-expression) {
            background: rgba(99, 102, 241, 0.2);
            color: #a5b4fc;
          }

          .section-content :global(.list-item),
          .section-content :global(.numbered-item),
          .section-content :global(.choice-item) {
            background: rgba(31, 41, 55, 0.5);
            border-left-color: #4b5563;
          }

          .section-content :global(.step-item) {
            background: rgba(31, 41, 55, 0.3);
            border-color: rgba(255, 255, 255, 0.1);
          }
        }

        /* Animation for content loading */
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

        .section-container {
          animation: fadeInUp 0.5s ease-out;
        }

        .section-container:nth-child(2) { animation-delay: 0.1s; }
        .section-container:nth-child(3) { animation-delay: 0.2s; }
        .section-container:nth-child(4) { animation-delay: 0.3s; }
      `}</style>
    </div>
  );
}