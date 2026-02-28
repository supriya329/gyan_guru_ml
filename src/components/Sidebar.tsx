import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  History, 
  Settings, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Moon, 
  Sun,
  GraduationCap,
  BrainCircuit,
  MessageSquare,
  LogOut
} from 'lucide-react';
import { format } from 'date-fns';

interface SidebarProps {
  user: any;
  lessons: any[];
  currentLessonId?: string;
  onSelectLesson: (id: string) => void;
  onNewLesson: () => void;
  onLogout: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
}

export default function Sidebar({ 
  user,
  lessons, 
  currentLessonId, 
  onSelectLesson, 
  onNewLesson,
  onLogout,
  isCollapsed,
  setIsCollapsed
}: SidebarProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      className="h-screen bg-zinc-50 dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-900 flex flex-col relative z-20"
    >
      <div className="p-4 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-zinc-900 dark:bg-white rounded-lg flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white dark:text-zinc-900" />
            </div>
            <span>GyanGuru</span>
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <div className="px-4 mb-6">
        <button
          onClick={onNewLesson}
          className={`w-full flex items-center gap-3 p-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium hover:opacity-90 transition-opacity ${isCollapsed ? 'justify-center' : ''}`}
        >
          <Plus className="w-5 h-5" />
          {!isCollapsed && <span>New Lesson</span>}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {!isCollapsed && <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">History</div>}
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            onClick={() => onSelectLesson(lesson.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${
              currentLessonId === lesson.id 
                ? 'bg-zinc-200 dark:bg-zinc-900 text-zinc-900 dark:text-white' 
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-900/50 text-zinc-500'
            } ${isCollapsed ? 'justify-center' : ''}`}
          >
            <MessageSquare className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <div className="flex flex-col items-start overflow-hidden flex-1">
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="text-sm font-medium truncate">{lesson.topic}</span>
                  <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-tighter shrink-0 ${
                    lesson.level === 'Beginner' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                    lesson.level === 'Intermediate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                  }`}>
                    {lesson.level[0]}
                  </span>
                </div>
                <span className="text-[10px] opacity-50">{format(new Date(lesson.created_at), 'MMM d, h:mm a')}</span>
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-zinc-200 dark:border-zinc-900 space-y-2">
        <button 
          onClick={() => setIsDark(!isDark)}
          className={`w-full flex items-center gap-3 p-3 hover:bg-zinc-200 dark:hover:bg-zinc-900 rounded-xl transition-colors ${isCollapsed ? 'justify-center' : ''}`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {!isCollapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
        
        <div className={`flex items-center gap-3 p-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shrink-0 flex items-center justify-center text-white font-bold text-xs">
            {user.username[0].toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <span className="text-xs font-bold truncate">{user.username}</span>
              <span className="text-[10px] text-zinc-500">Learner</span>
            </div>
          )}
          {!isCollapsed && (
            <button 
              onClick={onLogout}
              className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-red-500"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
