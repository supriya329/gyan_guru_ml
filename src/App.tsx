import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Sparkles, 
  History, 
  ArrowRight, 
  Loader2,
  BrainCircuit,
  GraduationCap,
  Zap,
  Flame,
  CheckCircle2,
  LogOut
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import LessonView from './components/LessonView';
import Auth from './components/Auth';
import { generateLesson, LessonContent } from './services/gemini';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentLesson, setCurrentLesson] = useState<LessonContent | null>(null);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      fetchHistory(storedToken);
    }
  }, []);

  const handleLogin = (newToken: string, newUser: any) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    fetchHistory(newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setHistory([]);
    setCurrentLesson(null);
  };

  const fetchHistory = async (authToken: string) => {
    try {
      const res = await fetch('/api/lessons', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Failed to fetch history", error);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim() || !token) return;
    setIsGenerating(true);
    setCurrentLesson(null);
    setIsSidebarCollapsed(true);

    try {
      const lesson = await generateLesson(topic, level);
      const id = crypto.randomUUID();
      
      // Save to DB
      await fetch('/api/lessons', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, topic, level, content: lesson })
      });

      setCurrentLesson(lesson);
      setCurrentLessonId(id);
      fetchHistory(token);
    } catch (error) {
      console.error("Generation failed", error);
      alert("Failed to generate lesson. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectLesson = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/lessons/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCurrentLesson(data.content);
      setCurrentLessonId(id);
      setIsSidebarCollapsed(true);
    } catch (error) {
      console.error("Failed to load lesson", error);
    }
  };

  const handleNewLesson = () => {
    setCurrentLesson(null);
    setCurrentLessonId(null);
    setTopic('');
    setIsSidebarCollapsed(false);
  };

  if (!user || !token) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      <Sidebar 
        user={user}
        lessons={history} 
        currentLessonId={currentLessonId || undefined}
        onSelectLesson={handleSelectLesson}
        onNewLesson={handleNewLesson}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <main className="flex-1 overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {!currentLesson && !isGenerating ? (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full flex flex-col items-center justify-center p-6 max-w-2xl mx-auto text-center"
            >
              <div className="w-20 h-20 bg-zinc-900 dark:bg-white rounded-3xl flex items-center justify-center mb-8 shadow-2xl rotate-3">
                <BrainCircuit className="w-10 h-10 text-white dark:text-zinc-900" />
              </div>
              <h1 className="text-5xl font-bold tracking-tight mb-4">What do you want to learn today?</h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-lg mb-12">
                Enter any Machine Learning topic and GyanGuru will craft a personalized, interactive lesson just for you.
              </p>

              <div className="w-full space-y-4">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-white transition-colors" />
                  <input 
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Random Forests, Neural Networks, PCA..."
                    className="w-full pl-12 pr-4 py-4 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white transition-all text-lg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
                    <button
                      key={l}
                      onClick={() => setLevel(l)}
                      className={`py-3 rounded-xl border font-medium transition-all flex items-center justify-center gap-2 ${
                        level === l 
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent shadow-lg scale-[1.02]' 
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      {l === 'Beginner' && <Zap className="w-4 h-4" />}
                      {l === 'Intermediate' && <Flame className="w-4 h-4" />}
                      {l === 'Advanced' && <GraduationCap className="w-4 h-4" />}
                      {l}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={!topic.trim()}
                  className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-xl mt-4"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate Lesson
                </button>
              </div>

              <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><CheckCircle2 className="w-4 h-4" /> Interactive Quiz</div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><CheckCircle2 className="w-4 h-4" /> Python Sandbox</div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><CheckCircle2 className="w-4 h-4" /> Flashcards</div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><CheckCircle2 className="w-4 h-4" /> Audio Summary</div>
              </div>
            </motion.div>
          ) : isGenerating ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 border-4 border-zinc-200 dark:border-zinc-800 rounded-full animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 animate-spin text-zinc-900 dark:text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-2">Crafting your lesson...</h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
                GyanGuru is researching "{topic}" and structuring the perfect {level.toLowerCase()} curriculum.
              </p>
              <div className="mt-8 flex gap-2">
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="lesson"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full"
            >
              {currentLesson && currentLessonId && (
                <LessonView 
                  lesson={currentLesson} 
                  lessonId={currentLessonId} 
                  level={history.find(h => h.id === currentLessonId)?.level || level} 
                  token={token}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
