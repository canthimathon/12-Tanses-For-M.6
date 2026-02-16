
import React, { useState, useEffect, useCallback } from 'react';
import { Question, QuestionType, TenseMission } from '../types';
import { Button } from './Button';
import { getExplanation } from '../services/geminiService';

interface QuizEngineProps {
  mission: TenseMission;
  onComplete: (score: number) => void;
  onExit: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ mission, onComplete, onExit }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const currentQuestion = mission.questions[currentIdx];

  const handleOptionSelect = (index: number) => {
    if (showFeedback) return;

    if (currentQuestion.type === QuestionType.SINGLE_CHOICE || currentQuestion.type === QuestionType.TRUE_FALSE) {
      setSelectedIndices([index]);
    } else if (currentQuestion.type === QuestionType.MULTIPLE_CHOICE) {
      setSelectedIndices(prev => 
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    }
  };

  const checkAnswer = async () => {
    const sortedSelected = [...selectedIndices].sort();
    const sortedCorrect = [...currentQuestion.correctAnswers].sort();
    
    const correct = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);
    setShowFeedback(true);

    // Get AI explanation for some variety or specifically for mistakes
    if (!correct || Math.random() > 0.7) {
      setLoadingAi(true);
      const expl = await getExplanation(
        currentQuestion.prompt, 
        selectedIndices.map(i => currentQuestion.options[i]).join(', '),
        mission.title
      );
      setAiExplanation(expl);
      setLoadingAi(false);
    }
  };

  const nextQuestion = () => {
    if (currentIdx + 1 < mission.questions.length) {
      setCurrentIdx(currentIdx + 1);
      setSelectedIndices([]);
      setShowFeedback(false);
      setIsCorrect(false);
      setAiExplanation(null);
    } else {
      onComplete(score);
    }
  };

  const progress = ((currentIdx + 1) / mission.questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto w-full p-6 animate-in fade-in duration-500">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={onExit} className="text-slate-400 hover:text-white flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Abort Mission
        </button>
        <span className="text-slate-400 font-medium">Mission Progress: {currentIdx + 1} / {mission.questions.length}</span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-800 rounded-full mb-10 overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="glass-morphism rounded-3xl p-8 mb-6 border-slate-700 shadow-2xl">
        <div className="mb-2 text-blue-400 text-xs font-bold uppercase tracking-widest">
          {currentQuestion.type.replace('_', ' ')}
        </div>
        <h2 className="text-2xl font-bold mb-8 leading-tight">{currentQuestion.prompt}</h2>

        <div className="space-y-4">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedIndices.includes(idx);
            const isActuallyCorrect = currentQuestion.correctAnswers.includes(idx);
            
            let borderColor = "border-slate-700";
            let bgColor = "bg-slate-800/50";
            
            if (showFeedback) {
              if (isActuallyCorrect) {
                borderColor = "border-emerald-500";
                bgColor = "bg-emerald-500/10";
              } else if (isSelected && !isActuallyCorrect) {
                borderColor = "border-red-500";
                bgColor = "bg-red-500/10";
              }
            } else if (isSelected) {
              borderColor = "border-blue-500";
              bgColor = "bg-blue-500/10";
            }

            return (
              <button
                key={idx}
                disabled={showFeedback}
                onClick={() => handleOptionSelect(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 group flex items-center justify-between ${borderColor} ${bgColor} ${!showFeedback && 'hover:border-blue-400 hover:bg-slate-800'}`}
              >
                <span className="text-lg">{option}</span>
                {isSelected && (
                   <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                   </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {showFeedback && (
        <div className={`mb-8 p-6 rounded-2xl animate-in slide-in-from-bottom-4 duration-300 ${isCorrect ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
          <div className="flex items-center gap-3 mb-2">
            {isCorrect ? (
              <span className="bg-emerald-500 text-white text-xs px-2 py-1 rounded font-bold">CORRECT</span>
            ) : (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">INCORRECT</span>
            )}
          </div>
          <p className="text-slate-300 italic mb-4">"{currentQuestion.explanation}"</p>
          
          {loadingAi ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
              Consulting the Commander...
            </div>
          ) : aiExplanation && (
            <div className="bg-slate-900/50 p-4 rounded-lg border-l-4 border-blue-500">
               <p className="text-blue-200 text-sm leading-relaxed"><strong>AI Intelligence:</strong> {aiExplanation}</p>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-4">
        {!showFeedback ? (
          <Button 
            fullWidth 
            disabled={selectedIndices.length === 0} 
            onClick={checkAnswer}
            size="lg"
          >
            Check Answer
          </Button>
        ) : (
          <Button 
            fullWidth 
            onClick={nextQuestion}
            size="lg"
          >
            {currentIdx + 1 === mission.questions.length ? 'Finalize Results' : 'Next Mission Phase'}
          </Button>
        )}
      </div>
    </div>
  );
};
