import { extractProblem, type QuestionType } from './problemExtractor';
import { generatePopupHTML } from './problemPopupTemplate';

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

export const openProblemInPopup = (problem: string, type: QuestionType) => {
  const { mainQuestion, correctAnswer, type: actualType, options = [] } = extractProblem(problem, type);
  
  console.log('Extracted problem data:', {
    mainQuestion,
    correctAnswer,
    actualType,
    options
  });

  const html = generatePopupHTML({
    mainQuestion,
    type: actualType,
    options,
    correctAnswer
  });

  const popup = window.open('', '_blank', 'width=800,height=600,left=' + ((window.screen.width - 800) / 2) + ',top=' + ((window.screen.height - 600) / 2));
  
  if (popup) {
    popup.document.write(html);
    popup.document.close();
  }
}; 