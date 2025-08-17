// Window 인터페이스 확장
declare global {
  interface Window {
    handleOptionClick: (userAnswer: string, element: Element) => Promise<void>;
    toggleAnswer: (userAnswer: string) => Promise<void>;
    isCheckingAnswer: boolean;
    selectedOption: Element | null;
    correctAnswer: string;
    mainQuestion: string;
    options: string[];
    showFeedback: (isCorrect: boolean, feedback: string) => void;
  }
}

export const openProblemInPopup = (problem: string, type: 'multiple-choice' | 'short-answer' | 'essay') => {
  // Extract problem text (excluding answer, solution, and teaching tips)
  let questionText = '';
  const questionMatch = problem.match(/\[Similar Problem\]([\s\S]*?)(?=\[Answer\]|$)/);
  if (questionMatch) {
    questionText = questionMatch[1]
      .replace(/Difficulty:.*\n/, '')
      .replace(/\*\*Question:\*\*\s*/, '')
      .trim();
  } else {
    questionText = problem.split('[Answer]')[0].trim();
  }
  
  // Remove metadata
  questionText = questionText
    .replace(/Difficulty:.*(\r?\n|\r)/g, '')
    .replace(/Multiple Choice.*(\r?\n|\r)/g, '')
    .replace(/Short Answer.*(\r?\n|\r)/g, '')
    .replace(/Essay.*(\r?\n|\r)/g, '')
    .replace(/Problem:\s*/, '')
    .replace(/^\s*\n/gm, '')  // Remove empty lines
    .trim();

  // Extract answer for grading
  const answerMatch = problem.match(/\[Answer\]([\s\S]*?)(?=\[Solution Process\]|$)/);
  let correctAnswer = '';
  if (answerMatch && answerMatch[1]) {
    console.log('Found answer section:', answerMatch[1]);
    const answerText = answerMatch[1].trim()
      .replace(/^Correct Answer:\s*/i, '')  // Remove "Correct Answer: "
      .replace(/^Answer:\s*/i, '')  // Also remove "Answer: "
      .trim();
    
    console.log('Cleaned answer text:', answerText);
    
    // For multiple choice questions
    const koreanNumber = answerText.match(/[①②③④]/);
    if (koreanNumber) {
      const symbolToLetter: { [key in '①'|'②'|'③'|'④']: string } = {
        '①': 'A',
        '②': 'B',
        '③': 'C',
        '④': 'D'
      };
      const symbol = koreanNumber[0] as '①'|'②'|'③'|'④';
      correctAnswer = symbolToLetter[symbol];
      console.log('Extracted from Korean number:', koreanNumber[0], '->', correctAnswer);
    } else {
      // Check for various answer formats
      const formats = [
        { regex: /^[A-D]\)?/i, extract: (m: RegExpMatchArray) => m[0][0].toUpperCase() },  // A), B), C), D)
        { regex: /\(([A-D])\)/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() },   // (A), (B), (C), (D)
        { regex: /^([A-D])[.\s]/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() }, // A. B. C. D.
        { regex: /\b([A-D])\b/i, extract: (m: RegExpMatchArray) => m[1].toUpperCase() }    // Just A B C D
      ];

      for (const format of formats) {
        const match = answerText.match(format.regex);
        if (match) {
          correctAnswer = format.extract(match);
          console.log('Extracted answer using format:', format.regex, '->', correctAnswer);
          break;
        }
      }

      // If still no answer found, try numeric or full text
      if (!correctAnswer) {
        const numericMatch = answerText.match(/\d+/);
        if (numericMatch) {
          correctAnswer = numericMatch[0];
          console.log('Extracted numeric answer:', correctAnswer);
        } else {
          correctAnswer = answerText;
          console.log('Using full answer text:', correctAnswer);
        }
      }
    }
  }

  if (!correctAnswer) {
    console.warn('Could not extract answer from problem:', problem);
  } else {
    console.log('Final extracted answer:', correctAnswer);
  }

  // Detect multiple choice and extract options
  const hasMultipleChoice = questionText.match(/[①②③④⑤]|[A-D]\)|[\(（]([A-D]|[1-5])[\)）]|\b[A-D]\./);
  const actualType = hasMultipleChoice ? 'multiple-choice' : type;

  // Extract options for multiple choice
  let options: string[] = [];
  let mainQuestion = questionText;
  if (actualType === 'multiple-choice') {
    // First, extract the main question and options
    const parts = questionText.split(/(?=[①②③④⑤]|(?:[A-D]\))|(?:\([A-D]\)))/);
    if (parts.length > 1) {
      mainQuestion = parts[0].trim();
      
      // Process each option
      for (let i = 1; i < parts.length; i++) {
        const optionText = parts[i].trim();
        // Remove the option marker and any leading/trailing whitespace
        const cleanOption = optionText.replace(/^[①②③④⑤]|[A-D]\)|\([A-D]\)|\s+/, '').trim();
        if (cleanOption) {
          options.push(cleanOption);
        }
      }
    }
  }

  // If no options were found, try alternative parsing
  if (options.length === 0 && actualType === 'multiple-choice') {
    const optionsText = questionText.substring(mainQuestion.length);
    options = optionsText.split(/[①②③④⑤]|[A-D]\)|\([A-D]\)/)
      .map(opt => opt.trim())
      .filter(opt => opt && opt !== mainQuestion);
  }

  const html = `<!DOCTYPE html>
<html>
  <head>
    <title>Problem Viewer</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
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
      }

      .option-button:hover {
        border-color: #10b981;
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(16, 185, 129, 0.2);
      }

      .option-button:active {
        transform: translateY(0);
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

      .option-button.selected {
        background: #f0f9ff;
        border-color: #60a5fa;
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(96, 165, 250, 0.2);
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

      .option-button {
        position: relative;
        overflow: hidden;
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
        border-color: #60a5fa;
      }

      .option-button.correct {
        border-color: #34d399;
        background: #d1fae5;
      }

      .option-button.incorrect {
        border-color: #f43f5e;
        background: #fee2e2;
      }
    </style>
  </head>
  <body class="p-6">
    <div class="problem-card max-w-3xl w-full mx-auto p-8">
      <div class="space-y-6">
        <div class="problem-text">${mainQuestion}</div>
        ${actualType === 'multiple-choice' ? `
          <div class="space-y-4" id="options-container">
            ${Array.isArray(options) ? options.map((option, index) => `
              <div 
                class="option-button p-5 flex items-center cursor-pointer hover:bg-blue-50 transition-all duration-200"
                data-option="${String.fromCharCode(65 + index)}"
              >
                <div class="circle-label">
                  ${String.fromCharCode(65 + index)}
                </div>
                <div class="text-lg">${option}</div>
              </div>
            `).join('') : ''}
          </div>
        ` : `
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
        `}
      </div>
    </div>
    <div id="feedback-toast" class="feedback-toast"></div>

    <script>
      window.isCheckingAnswer = false;
      window.selectedOption = null;
      window.correctAnswer = '${correctAnswer}';
      window.mainQuestion = '${mainQuestion.replace(/'/g, "\\'")}';
      window.options = ${JSON.stringify(options)};

      async function handleShortAnswer(event) {
        event.preventDefault();
        if (window.isCheckingAnswer) return;
        
        const form = document.getElementById('answer-form');
        const input = form.querySelector('input[name="answer"]');
        const userAnswer = input.value.trim();
        
        if (!userAnswer) return;
        
        window.isCheckingAnswer = true;
        console.log('Checking short answer:', userAnswer);
        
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
              prompt: 'As a math teacher, evaluate if this answer is correct:\\n\\n' +
                     'Question: ' + window.mainQuestion + '\\n\\n' +
                     'Student\\'s Answer: ' + userAnswer + '\\n' +
                     'Correct Answer: ' + window.correctAnswer + '\\n\\n' +
                     'Compare the student\\'s answer with the correct answer and provide appropriate feedback.\\n' +
                     'Consider mathematical equivalence, rounding, and units if applicable.\\n\\n' +
                     'Respond in this JSON format:\\n' +
                     '{\\n' +
                     '  "isCorrect": boolean (should be true if student\\'s answer matches the correct answer),\\n' +
                     '  "feedback": "Brief, encouraging feedback in English (2-3 sentences)"\\n' +
                     '}'
            })
          });

          if (!response.ok) {
            throw new Error('API call failed');
          }
          
          const result = await response.json();
          console.log('API Response:', result);
          
          // 정답/오답에 따른 시각적 피드백 추가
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
        console.log('Showing feedback:', { isCorrect, feedback });
        const toast = document.getElementById('feedback-toast');
        if (!toast) {
          console.error('Feedback toast element not found');
          return;
        }
        
        // Reset toast
        toast.className = 'feedback-toast';
        void toast.offsetWidth;
        
        // Show result with feedback
        toast.innerHTML = '<div class="feedback-content flex items-center gap-2 p-4">' +
          '<div class="feedback-icon text-2xl">' + (isCorrect ? '👏' : '💡') + '</div>' +
          '<div class="feedback-text">' + feedback + '</div>' +
          '</div>';
        toast.className = 'feedback-toast ' + (isCorrect ? 'correct' : 'incorrect') + ' show toast-animation';
        
        // Hide feedback after 5 seconds
        setTimeout(() => {
          toast.className = 'feedback-toast';
        }, 5000);
      };

      window.handleClick = async function(userAnswer, selectedOptionText, element) {
        if (window.isCheckingAnswer) return;
        console.log('Handling click:', userAnswer, selectedOptionText);
        
        // 이전에 선택된 옵션의 스타일 제거
        if (window.selectedOption) {
          window.selectedOption.classList.remove('selected', 'bg-blue-50');
        }
        
        // 현재 선택된 옵션에 스타일 적용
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
              prompt: 'As a math teacher, evaluate if this answer is correct:\\n\\n' +
                     'Question: ' + window.mainQuestion + '\\n\\n' +
                     'Options:\\n' + window.options.map((opt, idx) => String.fromCharCode(65 + idx) + ') ' + opt).join('\\n') + '\\n\\n' +
                     'Student\\'s Answer: ' + userAnswer + ' (' + selectedOptionText + ')\\n' +
                     'Note: The student selected option ' + userAnswer + ' which represents the value "' + selectedOptionText + '"\\n\\n' +
                     'Please evaluate if the selected value "' + selectedOptionText + '" is the correct answer.\\n' +
                     'Consider the mathematical concepts and calculations involved.\\n\\n' +
                     'Respond in this JSON format:\\n' +
                     '{\\n' +
                     '  "isCorrect": boolean (true if the selected value is mathematically correct),\\n' +
                     '  "feedback": "Detailed, encouraging feedback in English (2-3 sentences explaining why the answer is correct or what went wrong)"\\n' +
                     '}'
            })
          });

          if (!response.ok) {
            throw new Error('API call failed');
          }
          
          const result = await response.json();
          console.log('API Response:', result);
          
          // 정답/오답에 따른 시각적 피드백 추가
          if (result.isCorrect) {
            element.classList.add('bg-green-100', 'border-green-500');
          } else {
            element.classList.add('bg-red-100', 'border-red-500');
            // 정답 표시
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

      // 페이지 로드 완료 후 이벤트 리스너 설정
      document.addEventListener('DOMContentLoaded', () => {
        console.log('Setting up event listeners');
        const optionsContainer = document.getElementById('options-container');
        if (optionsContainer) {
          const optionButtons = optionsContainer.querySelectorAll('.option-button');
          optionButtons.forEach(button => {
            button.addEventListener('click', () => {
              const userAnswer = button.getAttribute('data-option');
              if (userAnswer) {
                console.log('Option clicked:', userAnswer);
                const selectedOptionText = button.querySelector('.text-lg')?.textContent || '';
                window.handleClick(userAnswer, selectedOptionText, button);
              }
            });
          });
          console.log('Event listeners added to', optionButtons.length, 'options');
        }
      });
    </script>
  </body>
</html>`;

  const popup = window.open('', '_blank', 'width=800,height=600,left=' + ((window.screen.width - 800) / 2) + ',top=' + ((window.screen.height - 600) / 2));
  
  if (popup) {
    popup.document.write(html);
    popup.document.close();
  }
}; 