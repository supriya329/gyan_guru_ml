import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rotate3D, ChevronLeft, ChevronRight } from 'lucide-react';

interface FlashcardsProps {
  cards: Array<{ question: string; answer: string }>;
}

export default function Flashcards({ cards }: FlashcardsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const next = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  return (
    <div className="my-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold">Flashcards</h3>
        <span className="text-sm text-zinc-500">{currentIndex + 1} of {cards.length}</span>
      </div>

      <div className="relative h-64 w-full perspective-1000">
        <motion.div
          className="relative w-full h-full transition-all duration-500 preserve-3d cursor-pointer"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Question</span>
            <p className="text-xl font-medium">{cards[currentIndex].question}</p>
            <div className="absolute bottom-4 right-4 text-zinc-300">
              <Rotate3D className="w-5 h-5" />
            </div>
          </div>

          {/* Back */}
          <div 
            className="absolute inset-0 backface-hidden bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border border-zinc-800 dark:border-zinc-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <span className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4">Answer</span>
            <p className="text-lg">{cards[currentIndex].answer}</p>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-4 mt-8">
        <button 
          onClick={prev}
          className="p-3 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button 
          onClick={next}
          className="p-3 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
}
