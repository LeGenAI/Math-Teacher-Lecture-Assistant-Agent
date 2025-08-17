import React from 'react';

interface ProblemDisplayProps {
  problem: string;
  type: 'multiple-choice' | 'short-answer' | 'essay';
}

const ProblemDisplay: React.FC<ProblemDisplayProps> = ({ problem, type }) => {
  const formatMultipleChoice = (problem: string) => {
    const lines = problem.split('\n');
    return (
      <div className="space-y-4">
        <div className="font-semibold text-lg mb-4">{lines[0]}</div>
        <div className="space-y-2">
          {lines.slice(1).map((line, index) => (
            line.trim() && (
              <div
                key={index}
                className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50"
              >
                <div className="w-6 h-6 flex items-center justify-center border rounded-full">
                  {String.fromCharCode(65 + index)}
                </div>
                <div>{line.replace(/^[①-⑤\d\.\s]+/, '').trim()}</div>
              </div>
            )
          ))}
        </div>
      </div>
    );
  };

  const formatOtherProblem = (problem: string) => {
    return (
      <div className="space-y-4">
        <div className="font-semibold text-lg whitespace-pre-wrap">{problem}</div>
        <div className="border-t border-dashed pt-4 mt-4">
          <div className="h-32 bg-gray-50 rounded-lg"></div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg">
      <div className="mb-6 text-sm text-gray-500">
        {type === 'multiple-choice' ? '객관식 문제' : 
         type === 'short-answer' ? '주관식 문제' : '서술형 문제'}
      </div>
      {type === 'multiple-choice' ? formatMultipleChoice(problem) : formatOtherProblem(problem)}
    </div>
  );
};

export default ProblemDisplay; 