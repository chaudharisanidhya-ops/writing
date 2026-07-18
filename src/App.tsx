import { useState, useEffect } from 'react';
import type { AppState, Difficulty, ScoringResult, PracticeSession, LessonProgress, ModuleType } from './types';
import Dashboard from './components/Dashboard';
import SWTPractice from './components/SWTPractice';
import EssayPractice from './components/EssayPractice';
import GrammarHub from './components/GrammarHub';
import MistakeLog from './components/MistakeLog';
import PracticeHistory from './components/PracticeHistory';
import Settings from './components/Settings';
import { Menu, X, Flame } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'pte_coach_state';

const initialProgressList: LessonProgress[] = [
  { lessonId: 'subject-verb-agreement', completed: false, score: 0, total: 5 },
  { lessonId: 'sentence-structure', completed: false, score: 0, total: 5 },
  { lessonId: 'verb-tense-consistency', completed: false, score: 0, total: 5 },
  { lessonId: 'articles', completed: false, score: 0, total: 5 },
  { lessonId: 'prepositions', completed: false, score: 0, total: 5 },
  { lessonId: 'parallel-structure', completed: false, score: 0, total: 5 },
  { lessonId: 'punctuation', completed: false, score: 0, total: 5 }
];

const defaultState: AppState = {
  streak: 0,
  lastActiveDate: '',
  completedDays: [],
  usedContentLog: [],
  practiceHistory: [],
  lessonProgressList: initialProgressList,
  apiKey: '',
  apiMode: 'mock',
  guidedDay: 1
};

export default function App() {
  const [state, setState] = useState<AppState>(defaultState);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [tabParams, setTabParams] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load state from localStorage on init
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure structure is maintained in case of updates
        setState({
          ...defaultState,
          ...parsed,
          lessonProgressList: parsed.lessonProgressList || initialProgressList
        });
      } catch (e) {
        console.error('Failed to parse localStorage state, loading defaults.', e);
        setState(defaultState);
      }
    }
  }, []);

  // Save state to localStorage on updates
  const saveState = (updated: AppState) => {
    setState(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  // Navigations with optional arguments
  const handleNavigate = (tab: string, params: any = null) => {
    setActiveTab(tab);
    setTabParams(params);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Streak Update Logic & Session Logger
  const handleSavePracticeSession = (
    type: ModuleType,
    promptTitle: string,
    promptText: string,
    difficulty: Difficulty,
    score: number,
    details: ScoringResult,
    userText: string
  ) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Check for streak modifications
    let updatedStreak = state.streak;
    let newLastActive = state.lastActiveDate;
    
    if (newLastActive !== todayStr) {
      if (newLastActive === '') {
        updatedStreak = 1;
      } else {
        const lastActiveDateObj = new Date(newLastActive);
        const todayDateObj = new Date(todayStr);
        // Difference in days
        const diffTime = Math.abs(todayDateObj.getTime() - lastActiveDateObj.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          updatedStreak += 1;
        } else if (diffDays > 1) {
          updatedStreak = 1; // Reset streak
        }
      }
      newLastActive = todayStr;
    }

    // Add to completed days list
    const updatedCompletedDays = state.completedDays.includes(todayStr)
      ? state.completedDays
      : [...state.completedDays, todayStr];

    // Auto-advance guided Day if both SWT and Essay are completed on the current day
    const historyToday = state.practiceHistory.filter(h => h.date.split('T')[0] === todayStr);
    const completedSWT = historyToday.some(h => h.type === 'swt') || type === 'swt';
    const completedEssay = historyToday.some(h => h.type === 'essay') || type === 'essay';
    
    let newGuidedDay = state.guidedDay;
    if (completedSWT && completedEssay && !state.completedDays.includes(todayStr)) {
      if (newGuidedDay < 30) {
        newGuidedDay += 1;
      }
    }

    // Add unique entry to no-repeat usedContentLog
    const contentId = `${type}-${difficulty}-${promptTitle.toLowerCase().replace(/\s+/g, '-')}`;
    const alreadyLog = state.usedContentLog.some(l => l.title === promptTitle && l.type === type);
    const updatedUsedContent = alreadyLog 
      ? state.usedContentLog 
      : [
          ...state.usedContentLog,
          {
            id: contentId,
            type,
            difficulty,
            theme: promptTitle,
            title: promptTitle,
            date: new Date().toISOString()
          }
        ];

    // Assemble new practice session item
    const newSession: PracticeSession = {
      id: `${type}-${Date.now()}`,
      type,
      date: new Date().toISOString(),
      difficulty,
      score,
      details,
      userText,
      promptTitle,
      promptText
    };

    saveState({
      ...state,
      streak: updatedStreak,
      lastActiveDate: newLastActive,
      completedDays: updatedCompletedDays,
      guidedDay: newGuidedDay,
      usedContentLog: updatedUsedContent,
      practiceHistory: [newSession, ...state.practiceHistory]
    });
  };

  // Log grammar quiz results
  const handleSaveQuizResult = (lessonId: string, score: number, total: number) => {
    const updatedProgress = state.lessonProgressList.map(item => {
      if (item.lessonId === lessonId) {
        return {
          lessonId,
          completed: true,
          score: Math.max(item.score, score), // keep highest score
          total,
          date: new Date().toISOString()
        };
      }
      return item;
    });

    saveState({
      ...state,
      lessonProgressList: updatedProgress
    });
  };

  // Settings Configuration updates
  const handleUpdateConfig = (config: { apiKey?: string; apiMode?: 'live' | 'mock'; guidedDay?: number }) => {
    saveState({
      ...state,
      ...config
    });
  };

  // Factory Reset
  const handleResetState = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setState(defaultState);
    setActiveTab('dashboard');
  };

  // Render components dynamically based on tab selection
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard state={state} onNavigate={handleNavigate} />;
      case 'swt':
        return (
          <SWTPractice
            state={state}
            onSaveSession={handleSavePracticeSession}
            onNavigateHome={() => handleNavigate('dashboard')}
            initialDifficulty={tabParams?.difficulty}
          />
        );
      case 'essay':
        return (
          <EssayPractice
            state={state}
            onSaveSession={handleSavePracticeSession}
            onNavigateHome={() => handleNavigate('dashboard')}
            initialDifficulty={tabParams?.difficulty}
          />
        );
      case 'grammar':
        return (
          <GrammarHub
            state={state}
            onSaveQuizResult={handleSaveQuizResult}
            onSaveSession={handleSavePracticeSession}
            onNavigateHome={() => handleNavigate('dashboard')}
            initialParams={tabParams}
          />
        );
      case 'mistakes':
        return <MistakeLog state={state} onNavigateHome={() => handleNavigate('dashboard')} />;
      case 'history':
        return (
          <PracticeHistory
            state={state}
            onNavigate={handleNavigate}
          />
        );
      case 'settings':
        return (
          <Settings
            state={state}
            onUpdateConfig={handleUpdateConfig}
            onResetState={handleResetState}
            onNavigateHome={() => handleNavigate('dashboard')}
          />
        );
      default:
        return <Dashboard state={state} onNavigate={handleNavigate} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Home' },
    { id: 'practice', label: 'Practice' },
    { id: 'grammar', label: 'Grammar Hub' },
    { id: 'history', label: 'History' },
    { id: 'settings', label: 'Settings' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F6]">
      {/* Navbar Container */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNavigate('dashboard')}>
            <span className="text-xl font-extrabold tracking-tight text-[#007a78] font-display">
              PTE Coach
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 h-full">
            {navItems.map((item) => {
              let isActive = activeTab === item.id;
              if (item.id === 'practice') {
                isActive = activeTab === 'swt' || activeTab === 'essay' || activeTab === 'practice';
              }
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id === 'practice' ? 'swt' : item.id)}
                  className={`h-16 flex items-center px-1 font-semibold text-sm transition relative border-b-2 cursor-pointer ${
                    isActive
                      ? 'border-[#007a78] text-[#007a78]'
                      : 'border-transparent text-slate-500 hover:text-[#007a78]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Header icons: Streak indicator and Avatar */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-slate-700 font-bold text-sm">
              <Flame className="w-5 h-5 text-[#007a78]" />
              <span>{state.streak}</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
              alt="User Profile"
              className="w-8 h-8 rounded-full border border-slate-200 object-cover"
            />
          </div>

          {/* Mobile menu toggler */}
          <div className="flex md:hidden items-center gap-3">
            <div className="flex items-center gap-1 text-slate-700 font-bold text-sm">
              <Flame className="w-4 h-4 text-[#007a78]" />
              <span>{state.streak}</span>
            </div>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-slate-500 hover:text-[#007a78] border border-slate-200 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 bg-white border-t border-slate-200 md:hidden animate-fade-in">
          <nav className="flex flex-col p-6 space-y-4 bg-white h-full overflow-y-auto">
            {navItems.map((item) => {
              let isActive = activeTab === item.id;
              if (item.id === 'practice') {
                isActive = activeTab === 'swt' || activeTab === 'essay' || activeTab === 'practice';
              }
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id === 'practice' ? 'swt' : item.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl text-sm font-bold border transition ${
                    isActive
                      ? 'border-[#007a78] bg-[#007a78]/5 text-[#007a78]'
                      : 'border-slate-100 text-slate-600 bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Viewport Content container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} PTE Coach Academic Preparation. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span className="hover:underline cursor-pointer">Terms of Service</span>
            <span className="hover:underline cursor-pointer">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
