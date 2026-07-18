export type Difficulty = 'easy' | 'medium' | 'hard';
export type ModuleType = 'swt' | 'essay' | 'vocab_sentences' | 'transformation' | 'error_correction' | 'question_formation';

export interface Mistake {
  id: string;
  type: 'grammar' | 'vocabulary' | 'form' | 'content' | 'spelling' | 'structure';
  original: string;
  correction: string;
  explanation: string;
  source: ModuleType;
  date: string;
  error_category?: string; // ID from errorTaxonomy
  severity?: 'minor' | 'moderate' | 'major';
}

export interface ScoringResult {
  overall_score: number;
  content_score: number;
  form_score: number;
  grammar_score: number;
  vocabulary_score: number;
  structure_score?: number; // Only for Essay
  spelling_score?: number;  // Only for Essay
  word_count: number;
  is_one_sentence?: boolean; // Only for SWT
  position_clear?: boolean;  // Only for Essay
  mistakes: Omit<Mistake, 'id' | 'source' | 'date'>[];
  model_summary_example?: string; // Only for SWT
  overall_feedback: string;
  
  // New activity types specific properties
  vocab_words?: string[];
  sentences_feedback?: {
    sentence: string;
    tense: string;
    is_correct: boolean;
    mistakes: Omit<Mistake, 'id' | 'source' | 'date'>[];
    corrected?: string;
    explanation?: string;
    severity?: 'minor' | 'moderate' | 'major';
  }[];
  drill_results?: {
    base?: string;
    task?: string;
    user_answer: string;
    ideal_answer: string;
    is_correct: boolean;
    mistakes: Omit<Mistake, 'id' | 'source' | 'date'>[];
    explanation?: string;
    severity?: 'minor' | 'moderate' | 'major';
  }[];
}

export interface PracticeSession {
  id: string;
  type: ModuleType;
  date: string;
  difficulty: Difficulty;
  score: number;
  details: ScoringResult;
  userText: string;
  promptTitle: string;
  promptText: string; // The passage, vocabulary words, base sentences, etc.
}

export interface ContentLogItem {
  id: string; // unique identifier (hash/slug of title or prompt)
  type: ModuleType;
  difficulty: Difficulty;
  theme: string;
  title: string;
  date: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  explanation: string;
  examples: {
    wrong: string;
    correct: string;
    note: string;
  }[];
  questions: QuizQuestion[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  total: number;
  date?: string;
}

export interface AppState {
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  completedDays: string[]; // array of YYYY-MM-DD
  usedContentLog: ContentLogItem[];
  practiceHistory: PracticeSession[];
  lessonProgressList: LessonProgress[];
  apiKey: string;
  apiMode: 'live' | 'mock';
  guidedDay: number; // Day 1 to 30
}
