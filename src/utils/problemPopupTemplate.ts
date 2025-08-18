// 문제 팝업 HTML 템플릿
import { generateAnswerCheckPrompt } from './promptTemplates';

export interface PopupTemplateData {
  mainQuestion: string;
  type: 'multiple-choice' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer: string;
}

export const generatePopupHTML = (data: PopupTemplateData): string => {
  const { mainQuestion, type, options = [], correctAnswer } = data;
  
  // Generate optimized prompts for answer checking
  const shortAnswerPrompt = generateAnswerCheckPrompt(
    mainQuestion, 
    'USER_ANSWER_PLACEHOLDER', 
    '', 
    'short-answer'
  ).replace(/"/g, '\\"');
  
  const multipleChoicePrompt = generateAnswerCheckPrompt(
    mainQuestion,
    'USER_ANSWER_PLACEHOLDER',
    'SELECTED_OPTION_PLACEHOLDER',
    'multiple-choice',
    options
  ).replace(/"/g, '\\"');
  
  const optionsHTML = type === 'multiple-choice' && Array.isArray(options) 
    ? options.map((option, index) => `
        <div 
          class="option-button p-5 flex items-center cursor-pointer hover:bg-blue-50 transition-all duration-200"
          data-option="${String.fromCharCode(65 + index)}"
        >
          <div class="circle-label">
            ${String.fromCharCode(65 + index)}
          </div>
          <div class="text-lg">${option}</div>
        </div>
      `).join('')
    : '';

  const answerFormHTML = type !== 'multiple-choice' ? `
    <div class="space-y-6">
      <form id="answer-form" onsubmit="handleShortAnswer(event)" class="space-y-4">
        <input 
          type="text" 
          name="answer"
          class="input-answer"
          placeholder="Enter your answer..."
          required
        />
        <button type="submit" class="submit-button">
          Submit Answer
        </button>
      </form>
    </div>
  ` : '';

  return `<!DOCTYPE html>
<html>
  <head>
    <title>Problem Viewer</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      ${getPopupStyles()}
    </style>
  </head>
  <body class="p-6">
    <div class="problem-card max-w-3xl w-full mx-auto p-8">
      <div class="space-y-6">
        <div class="problem-text">${mainQuestion.replace(/^\*\*Problem\*\*:\s*/, '').replace(/^Problem:\s*/, '')}</div>
        ${type === 'multiple-choice' ? `
          <div class="space-y-4" id="options-container">
            ${optionsHTML}
          </div>
        ` : answerFormHTML}
      </div>
    </div>
    <div id="feedback-toast" class="feedback-toast"></div>

    <script>
      ${getPopupScript(correctAnswer, mainQuestion, options, shortAnswerPrompt, multipleChoicePrompt)}
    </script>
  </body>
</html>`;
};

const getPopupStyles = (): string => `
  @font-face {
    font-family: 'SOGANG';
    src: url('/fonts/SOGANG_UNIVERSITY_for_windows.ttf') format('truetype');
  }
  
  body {
    background: white;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    margin: 0;
    font-family: 'SOGANG', sans-serif;
  }

  .problem-card {
    position: relative;
    background: white;
    border-radius: 24px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 800px;
  }

  .problem-card::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(45deg, #10b981, #34d399);
    border-radius: 26px;
    z-index: -1;
    opacity: 0.5;
  }

  .option-button {
    background: white;
    border: 2px solid #e2e8f0;
    border-radius: 16px;
    transition: all 0.3s ease;
    cursor: pointer;
    overflow: hidden;
    position: relative;
  }

  .option-button:hover {
    border-color: #10b981;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.2);
  }

  .option-button:active {
    transform: translateY(0);
  }

  .option-button::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: currentColor;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .option-button:hover::after {
    opacity: 0.05;
  }

  .option-button.selected {
    background: #f0f9ff;
    border-color: #60a5fa;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(96, 165, 250, 0.2);
  }

  .option-button.correct {
    border-color: #34d399;
    background: #d1fae5;
  }

  .option-button.incorrect {
    border-color: #f43f5e;
    background: #fee2e2;
  }

  .circle-label {
    background: #ecfdf5;
    border: 2px solid #10b981;
    color: #047857;
    font-weight: bold;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    margin-right: 12px;
  }

  .problem-text {
    font-size: 1.25rem;
    line-height: 1.8;
    color: #1f2937;
    margin-bottom: 2rem;
    padding: 1rem;
    border-radius: 12px;
    background: #f8fafc;
    border-left: 4px solid #60a5fa;
  }

  .input-answer {
    width: 100%;
    padding: 1rem;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1.1rem;
    transition: all 0.3s ease;
    background: #f8fafc;
  }

  .input-answer:focus {
    outline: none;
    border-color: #60a5fa;
    box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.2);
  }

  .submit-button {
    width: 100%;
    padding: 1rem;
    background: linear-gradient(45deg, #60a5fa, #34d399);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 1.1rem;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .submit-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(96, 165, 250, 0.3);
  }

  .feedback-toast {
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 16px 24px;
    border-radius: 12px;
    color: white;
    font-weight: bold;
    opacity: 0;
    transition: all 0.3s ease;
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    min-width: 300px;
    text-align: center;
  }

  .feedback-toast.show {
    opacity: 1;
  }

  .feedback-toast.correct {
    background: linear-gradient(45deg, #34d399, #60a5fa);
  }

  .feedback-toast.incorrect {
    background: linear-gradient(45deg, #f87171, #f43f5e);
  }

  .toast-animation {
    animation: bounceIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }

  @keyframes bounceIn {
    0% { transform: translate(-50%, -100%); opacity: 0; }
    60% { transform: translate(-50%, 10%); }
    100% { transform: translate(-50%, 0); opacity: 1; }
  }

  @keyframes fadeOut {
    from { opacity: 1; transform: translate(-50%, 0); }
    to { opacity: 0; transform: translate(-50%, -20px); }
  }
`;

const getPopupScript = (
  correctAnswer: string, 
  mainQuestion: string, 
  options: string[], 
  shortAnswerPrompt: string, 
  multipleChoicePrompt: string
): string => `
  window.isCheckingAnswer = false;
  window.selectedOption = null;
  window.correctAnswer = '${correctAnswer}';
  window.mainQuestion = '${mainQuestion.replace(/\*\*Problem\*\*:\s*/, '').replace(/Problem:\s*/, '').replace(/'/g, "\\'")}';
  window.options = ${JSON.stringify(options)};

  async function handleShortAnswer(event) {
    event.preventDefault();
    if (window.isCheckingAnswer) return;
    
    const form = document.getElementById('answer-form');
    const input = form.querySelector('input[name="answer"]');
    const userAnswer = input.value.trim();
    
    if (!userAnswer) return;
    
    window.isCheckingAnswer = true;
    
    try {
      const response = await fetch('/api/check-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAnswer,
          questionText: window.mainQuestion,
          correctAnswer: window.correctAnswer,
          questionType: 'short-answer',
          prompt: "${shortAnswerPrompt}".replace('USER_ANSWER_PLACEHOLDER', userAnswer)
        })
      });

      if (!response.ok) {
        throw new Error('API call failed');
      }
      
      const result = await response.json();
      
      const inputElement = document.querySelector('.input-answer');
      if (result.isCorrect) {
        inputElement.classList.add('border-green-500', 'bg-green-50');
      } else {
        inputElement.classList.add('border-red-500', 'bg-red-50');
      }
      
      window.showFeedback(result.isCorrect, result.feedback);
    } catch (error) {
      console.error('Error checking answer:', error);
      window.showFeedback(false, "An error occurred while checking your answer. Please try again.");
    } finally {
      window.isCheckingAnswer = false;
    }
  }

  window.showFeedback = function(isCorrect, feedback) {
    const toast = document.getElementById('feedback-toast');
    if (!toast) return;
    
    toast.className = 'feedback-toast';
    void toast.offsetWidth;
    
    toast.innerHTML = '<div class="feedback-content flex items-center gap-2 p-4">' +
      '<div class="feedback-icon text-2xl">' + (isCorrect ? '👏' : '💡') + '</div>' +
      '<div class="feedback-text">' + feedback + '</div>' +
      '</div>';
    toast.className = 'feedback-toast ' + (isCorrect ? 'correct' : 'incorrect') + ' show toast-animation';
    
    setTimeout(() => {
      toast.className = 'feedback-toast';
    }, 5000);
  };

  window.handleClick = async function(userAnswer, selectedOptionText, element) {
    if (window.isCheckingAnswer) return;
    
    if (window.selectedOption) {
      window.selectedOption.classList.remove('selected', 'bg-blue-50');
    }
    
    element.classList.add('selected', 'bg-blue-50');
    window.selectedOption = element;
    window.isCheckingAnswer = true;
    
    try {
      const response = await fetch('/api/check-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAnswer,
          selectedOptionText,
          questionText: window.mainQuestion,
          allOptions: window.options,
          correctAnswer: window.correctAnswer,
          questionType: 'multiple-choice',
          prompt: "${multipleChoicePrompt}"
                   .replace('USER_ANSWER_PLACEHOLDER', userAnswer)
                   .replace('SELECTED_OPTION_PLACEHOLDER', selectedOptionText)
        })
      });

      if (!response.ok) {
        throw new Error('API call failed');
      }
      
      const result = await response.json();
      
      if (result.isCorrect) {
        element.classList.add('bg-green-100', 'border-green-500');
      } else {
        element.classList.add('bg-red-100', 'border-red-500');
        const correctOptionElement = document.querySelector('[data-option="' + window.correctAnswer + '"]');
        if (correctOptionElement) {
          correctOptionElement.classList.add('bg-green-100', 'border-green-500');
        }
      }
      
      window.showFeedback(result.isCorrect, result.feedback);
    } catch (error) {
      console.error('Error checking answer:', error);
      window.showFeedback(false, "An error occurred while checking your answer. Please try again.");
    } finally {
      window.isCheckingAnswer = false;
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const optionsContainer = document.getElementById('options-container');
    if (optionsContainer) {
      const optionButtons = optionsContainer.querySelectorAll('.option-button');
      optionButtons.forEach(button => {
        button.addEventListener('click', () => {
          const userAnswer = button.getAttribute('data-option');
          if (userAnswer) {
            const selectedOptionText = button.querySelector('.text-lg')?.textContent || '';
            window.handleClick(userAnswer, selectedOptionText, button);
          }
        });
      });
    }
  });
`;