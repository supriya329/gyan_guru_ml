import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, ChevronRight, RotateCcw } from 'lucide-react';
import { LessonContent } from '../services/gemini';

interface QuizProps {
  quiz: LessonContent['quiz'];
  onComplete: (score: number, total: number) => void;
}

export default function Quiz({ quiz, onComplete }: QuizProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const totalQuestions = quiz.mcqs.length;
  const score = Object.entries(answers).reduce((acc, [idx, ans]) => {
    return acc + (ans === quiz.mcqs[parseInt(idx)].correct_index ? 1 : 0);
  }, 0);

  const handleAnswer = (optionIndex: number) => {
    if (submitted) return;
    setAnswers({ ...answers, [currentStep]: optionIndex });
  };

  const next = () => {
    if (currentStep < totalQuestions - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
      onComplete(score, totalQuestions);
    }
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl text-center"
      >
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Quiz Completed!</h3>
        <p className="text-zinc-500 dark:text-zinc-400 mb-6">
          You scored {score} out of {totalQuestions}
        </p>
        <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-3 rounded-full overflow-hidden mb-8">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(score / totalQuestions) * 100}%` }}
            className="h-full bg-emerald-500"
          />
        </div>
        <button 
          onClick={() => {
            setCurrentStep(0);
            setAnswers({});
            setShowResult(false);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-semibold mx-auto hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-4 h-4" />
          Retake Quiz
        </button>
      </motion.div>
    );
  }

  const q = quiz.mcqs[currentStep];
  const isCorrect = answers[currentStep] === q.correct_index;
  const isWrong = answers[currentStep] !== undefined && answers[currentStep] !== q.correct_index;

  return (
    <div className="space-y-6 my-12">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Knowledge Check</h3>
        <span className="text-sm text-zinc-500">Question {currentStep + 1} of {totalQuestions}</span>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <p className="text-lg font-medium mb-6">{q.question}</p>
        <div className="space-y-3">
          {q.options.map((option, idx) => {
            const isSelected = answers[currentStep] === idx;
            const showCorrect = answers[currentStep] !== undefined && idx === q.correct_index;
            const showWrong = isSelected && idx !== q.correct_index;

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={answers[currentStep] !== undefined}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                  showCorrect 
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400' 
                    : showWrong
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400'
                    : isSelected
                    ? 'border-zinc-900 dark:border-white bg-zinc-100 dark:bg-zinc-800'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <span>{option}</span>
                {showCorrect && <CheckCircle2 className="w-5 h-5" />}
                {showWrong && <XCircle className="w-5 h-5" />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {answers[currentStep] !== undefined && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm"
            >
              <p className="font-bold mb-1">{isCorrect ? 'Correct!' : 'Not quite.'}</p>
              <p className="text-zinc-600 dark:text-zinc-400">{q.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-end">
        <button
          onClick={next}
          disabled={answers[currentStep] === undefined}
          className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          {currentStep === totalQuestions - 1 ? 'Finish' : 'Next Question'}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
