import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import { 
  Download, 
  Volume2, 
  BookOpen, 
  Code2, 
  Brain, 
  HelpCircle, 
  CheckCircle2,
  FileJson,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import { LessonContent, generateAudioSummary, generateImage } from '../services/gemini';
import { generateIpynb, downloadFile } from '../services/notebook';
import CodeSandbox from './CodeSandbox';
import Quiz from './Quiz';
import Flashcards from './Flashcards';

interface VisualAidProps {
  prompt: string;
  className?: string;
  onLoad?: (url: string) => void;
}

function VisualAid({ prompt, className, onLoad }: VisualAidProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchImage = async () => {
      try {
        const url = await generateImage(prompt);
        if (mounted) {
          setImageUrl(url);
          setIsLoading(false);
          if (url && onLoad) onLoad(url);
        }
      } catch (err) {
        console.error("Failed to generate image", err);
        if (mounted) {
          setError(true);
          setIsLoading(false);
        }
      }
    };
    fetchImage();
    return () => { mounted = false; };
  }, [prompt]);

  if (isLoading) {
    return (
      <div className={`aspect-video bg-zinc-100 dark:bg-zinc-900 rounded-2xl flex flex-col items-center justify-center gap-3 border border-zinc-200 dark:border-zinc-800 ${className}`}>
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Generating Visual Aid...</span>
      </div>
    );
  }

  if (error || !imageUrl) {
    return null;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative group ${className}`}
    >
      <img 
        src={imageUrl} 
        alt={prompt} 
        className="w-full aspect-video object-cover rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-lg"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 rounded-2xl">
        <p className="text-white text-[10px] font-medium leading-tight">{prompt}</p>
      </div>
    </motion.div>
  );
}

interface LessonViewProps {
  lesson: LessonContent;
  lessonId: string;
  level: string;
  token: string;
}

export default function LessonView({ lesson, lessonId, level, token }: LessonViewProps) {
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, string>>({});

  const handleDownloadNotebook = () => {
    const ipynb = generateIpynb(lesson, loadedImages);
    downloadFile(ipynb, `${lesson.title.replace(/\s+/g, '_')}.ipynb`, 'application/x-ipynb+json');
  };

  const handlePlayAudio = async () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
      return;
    }

    setIsGeneratingAudio(true);
    try {
      const wavBytes = await generateAudioSummary(lesson.podcast_script);
      if (wavBytes) {
        const blob = new Blob([wavBytes], { type: 'audio/mpeg' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        const audio = new Audio(url);
        audio.play();
      }
    } catch (error) {
      console.error("Failed to generate audio", error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleDownloadAudio = async () => {
    let url = audioUrl;
    if (!url) {
      setIsGeneratingAudio(true);
      try {
        const wavBytes = await generateAudioSummary(lesson.podcast_script);
        if (wavBytes) {
          const blob = new Blob([wavBytes], { type: 'audio/mpeg' });
          url = URL.createObjectURL(blob);
          setAudioUrl(url);
        }
      } catch (error) {
        console.error("Failed to generate audio", error);
      } finally {
        setIsGeneratingAudio(false);
      }
    }

    if (url) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `${lesson.title.replace(/\s+/g, '_')}_Podcast.mp3`;
      a.click();
    }
  };

  const handleQuizComplete = async (score: number, total: number) => {
    try {
      await fetch(`/api/lessons/${lessonId}/quiz`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ score, total })
      });
    } catch (error) {
      console.error("Failed to save quiz score", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold uppercase tracking-widest rounded-full">
              Machine Learning Lesson
            </span>
            <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full ${
              level === 'Beginner' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
              level === 'Intermediate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
              'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
            }`}>
              {level}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePlayAudio}
              disabled={isGeneratingAudio}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 flex items-center gap-2 text-sm"
            >
              {isGeneratingAudio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
              Podcast
            </button>
            <button 
              onClick={handleDownloadAudio}
              disabled={isGeneratingAudio}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" />
              Audio
            </button>
            <button 
              onClick={handleDownloadNotebook}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" />
              Notebook
            </button>
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">{lesson.title}</h1>
      </motion.div>

      <section className="mb-16">
        <div className="flex items-center gap-2 text-zinc-400 mb-4">
          <BookOpen className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Introduction</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{lesson.introduction}</ReactMarkdown>
          </div>
          <VisualAid 
            prompt={lesson.visual_aids.introduction} 
            onLoad={(url) => setLoadedImages(prev => ({ ...prev, introduction: url }))}
          />
        </div>
      </section>

      <section className="mb-16">
        <div className="flex items-center gap-2 text-zinc-400 mb-6">
          <Brain className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Core Concepts</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {lesson.core_concepts.map((concept, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl flex gap-3"
            >
              <div className="w-6 h-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">
                {i + 1}
              </div>
              <p className="text-sm">{concept}</p>
            </motion.div>
          ))}
        </div>
        {lesson.visual_aids.concepts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.visual_aids.concepts.slice(0, 2).map((prompt, i) => (
              <VisualAid 
                key={i} 
                prompt={prompt} 
                onLoad={(url) => setLoadedImages(prev => ({ ...prev, [`concept${i}`]: url }))}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mb-16">
        <div className="flex items-center gap-2 text-zinc-400 mb-4">
          <FileJson className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Mathematical Explanation</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{lesson.mathematical_explanation}</ReactMarkdown>
          </div>
          <VisualAid 
            prompt={lesson.visual_aids.math} 
            onLoad={(url) => setLoadedImages(prev => ({ ...prev, math: url }))}
          />
        </div>
      </section>

      <section className="mb-16">
        <div className="flex items-center gap-2 text-zinc-400 mb-4">
          <Code2 className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Python Implementation</span>
        </div>
        <div className="prose dark:prose-invert max-w-none mb-6">
          <ReactMarkdown>{lesson.python_example.explanation}</ReactMarkdown>
        </div>
        <CodeSandbox initialCode={lesson.python_example.code} />
      </section>

      <Flashcards cards={lesson.flashcards} />

      <section className="mb-16">
        <div className="flex items-center gap-2 text-zinc-400 mb-4">
          <HelpCircle className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Quiz</span>
        </div>
        <Quiz quiz={lesson.quiz} onComplete={handleQuizComplete} />
      </section>

      <footer className="pt-12 border-t border-zinc-200 dark:border-zinc-800 text-center text-zinc-500 text-sm">
        <p>GyanGuru – Your AI-powered Machine Learning Journey</p>
      </footer>
    </div>
  );
}
