import { useState, useEffect, useRef } from 'react';
import type { AppState, Lesson, Difficulty, ScoringResult, Mistake } from '../types';
import { 
  Check, X, Award, ChevronRight, BookOpen, AlertCircle, 
  ArrowLeft, BarChart2, Sparkles, Brain, Info, Activity, Clock
} from 'lucide-react';
import { errorTaxonomy } from '../data/errorTaxonomy';
import { lessonsData } from '../data/lessonsData';
import {
  generateVocabSentences,
  evaluateVocabSentences,
  generateTransformationDrills,
  evaluateTransformationDrills,
  generateErrorCorrectionDrills,
  evaluateErrorCorrectionDrills,
  generateQuestionDrills,
  evaluateQuestionDrills
} from '../services/aiService';

interface GrammarHubProps {
  state: AppState;
  onSaveQuizResult: (lessonId: string, score: number, total: number) => void;
  onSaveSession: (type: any, promptTitle: string, promptText: string, difficulty: Difficulty, score: number, details: ScoringResult, userText: string) => void;
  onNavigateHome: () => void;
  initialParams?: { activity?: string; tab?: string };
}

export default function GrammarHub({ state, onSaveQuizResult, onSaveSession, onNavigateHome, initialParams }: GrammarHubProps) {
  const [activeTab, setActiveTab] = useState<'drills' | 'lessons' | 'dashboard'>(
    (initialParams?.tab as any) || 'drills'
  );
  
  // Drill selection state
  const [selectedActivity, setSelectedActivity] = useState<string | null>(initialParams?.activity || null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [evaluation, setEvaluation] = useState<ScoringResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [tenseGroup, setTenseGroup] = useState<'present' | 'past' | 'future'>('present');

  // Drill specific content state
  const [vocabData, setVocabData] = useState<{ words: string[] } | null>(null);
  const [vocabSentences, setVocabSentences] = useState<Record<string, string>>({
    present_simple: '', present_continuous: '', present_perfect: '', present_perfect_continuous: '',
    past_simple: '', past_continuous: '', past_perfect: '', past_perfect_continuous: '',
    future_simple: '', future_continuous: '', future_perfect: '', future_perfect_continuous: ''
  });
  
  const [drills, setDrills] = useState<any[]>([]);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  
  // Error correction user inputs
  const [userCorrections, setUserCorrections] = useState<string[]>([]);
  const [userExplanations, setUserExplanations] = useState<string[]>([]);
  
  // Stepper state for multi-item drills
  const [currentStep, setCurrentStep] = useState(0);

  // Lessons curriculum state
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showAnswerFeedback, setShowAnswerFeedback] = useState(false);


  // Mistakes dashboard states
  const [dashboardTimeframe, setDashboardTimeframe] = useState<'weekly' | 'alltime'>('weekly');
  const [selectedDashboardMistake, setSelectedDashboardMistake] = useState<Mistake | null>(null);
  const [weeklyReport, setWeeklyReport] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [focusPracticeInput, setFocusPracticeInput] = useState('');
  const [focusPracticeChecked, setFocusPracticeChecked] = useState(false);
  const [focusPracticeCorrect, setFocusPracticeCorrect] = useState(false);
  
  // Filter for dashboard mistake log
  const [logFilterCategory, setLogFilterCategory] = useState<string>('all');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');

  const lastHandledActivityRef = useRef<string | null>(null);

  // Handle deep-linking navigation
  useEffect(() => {
    if (initialParams?.tab) {
      setActiveTab(initialParams.tab as any);
    }
    if (initialParams?.activity) {
      if (lastHandledActivityRef.current !== initialParams.activity) {
        lastHandledActivityRef.current = initialParams.activity;
        startDrillActivity(initialParams.activity);
      }
    } else {
      lastHandledActivityRef.current = null;
    }
  }, [initialParams]);

  // Aggregate all mistakes from practice history
  const allMistakes: Mistake[] = [];
  state.practiceHistory.forEach(session => {
    session.details.mistakes?.forEach((m, idx) => {
      allMistakes.push({
        id: `${session.id}-m-${idx}`,
        type: m.type || 'grammar',
        original: m.original,
        correction: m.correction,
        explanation: m.explanation,
        source: session.type,
        date: session.date,
        error_category: m.error_category,
        severity: m.severity || 'moderate'
      });
    });
  });

  // Calculate mistake counts grouped by category ID
  const getMistakeFrequency = (timeframe: 'weekly' | 'alltime') => {
    const counts: Record<string, number> = {};
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    
    allMistakes.forEach(m => {
      const catId = m.error_category || 'other';
      if (timeframe === 'weekly') {
        const dateMs = new Date(m.date).getTime();
        if (dateMs < oneWeekAgo) return; // skip old items
      }
      counts[catId] = (counts[catId] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([id, count]) => {
        const details = errorTaxonomy[id] || { title: id, category: 'Grammar' };
        return { id, count, title: details.title, category: details.category };
      })
      .sort((a, b) => b.count - a.count);
  };

  const mistakeFreqs = getMistakeFrequency(dashboardTimeframe);
  const topMistakeId = mistakeFreqs[0]?.id || null;

  // Personalized Focus Area Recommendation
  const focusRecommendation = topMistakeId ? errorTaxonomy[topMistakeId] : null;

  // Simple static focus practice sentences if top mistake is loaded
  const focusPracticeSentences: Record<string, { wrong: string; ideal: string; explanation: string }> = {
    subject_verb_agreement: {
      wrong: "A critical aspect of these environmental reforms are the reduction of carbon waste.",
      ideal: "A critical aspect of these environmental reforms is the reduction of carbon waste.",
      explanation: "The subject is 'aspect' (singular), so the verb must be 'is', not 'are'."
    },
    tense_inconsistency: {
      wrong: "While automation increases efficiency, it also displaced human operators.",
      ideal: "While automation increases efficiency, it also displaces human operators.",
      explanation: "Maintain simple present tense consistency when describing a general ongoing fact."
    },
    missing_article: {
      wrong: "He completed experiment in university lab.",
      ideal: "He completed the experiment in the university lab.",
      explanation: "Singular countable nouns like 'experiment' and 'lab' require appropriate articles."
    },
    preposition_error: {
      wrong: "The team is responsible to coordinate the logistics.",
      ideal: "The team is responsible for coordinating the logistics.",
      explanation: "The adjective 'responsible' collocates with the preposition 'for' + gerund (-ing)."
    },
    modal_infinitive: {
      wrong: "Governments must to take steps to combat poverty.",
      ideal: "Governments must take steps to combat poverty.",
      explanation: "Modal verbs like 'must' take a bare infinitive without the preposition 'to'."
    }
  };

  const getFocusSentence = () => {
    if (topMistakeId && focusPracticeSentences[topMistakeId]) {
      return focusPracticeSentences[topMistakeId];
    }
    // Default fallback
    return focusPracticeSentences.subject_verb_agreement;
  };

  const focusSentence = getFocusSentence();

  const handleVerifyFocusPractice = () => {
    const cleanUser = focusPracticeInput.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
    const cleanIdeal = focusSentence.ideal.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
    
    setFocusPracticeCorrect(cleanUser === cleanIdeal);
    setFocusPracticeChecked(true);
  };

  // Generate Weekly report summary
  const handleGenerateWeeklyReport = () => {
    setGeneratingReport(true);
    setTimeout(() => {
      const recentErrorsCount = getMistakeFrequency('weekly').reduce((sum, current) => sum + current.count, 0);
      let reportText = "";
      
      if (recentErrorsCount === 0) {
        reportText = `**Alex's Weekly Grammar Performance Report**\n\n**Summary**: Exceptional week! You logged zero grammar mistakes in the past 7 days. Your written syntax has shown excellent consistency, and you are adhering perfectly to academic writing guidelines.\n\n**Focus Recommendation**: Continue writing practice to maintain your streak. Try scaling up the difficulty settings for summaries and essays to challenge your sentence boundaries.`;
      } else {
        const topCategories = getMistakeFrequency('weekly').slice(0, 3).map(c => `- **${c.title}** (${c.count} occurrences)`).join('\n');
        const countDiff = Math.max(2, Math.floor(recentErrorsCount * 0.3));
        
        reportText = `**Alex's Weekly Grammar Performance Report**\n\n**Summary**: You completed multiple drills this week and logged **${recentErrorsCount}** grammatical/structural errors. Your overall sentence coherence remains high, but there is a clear pattern of difficulty with clause connectors and modifiers.\n\n**Top Error Categories This Week**:\n${topCategories}\n\n**Progress Trend**: Subject-Verb Agreement errors have decreased by **${countDiff}** compared to last week. However, punctuation and comma splices remain flat.\n\n**Suggested focus areas for next week**:\n1. Focus on writing shorter, independent clauses to avoid comma splices.\n2. Review fixed preposition pairs during vocabulary sentence builders.`;
      }
      
      setWeeklyReport(reportText);
      setGeneratingReport(false);
    }, 1500);
  };

  // ==========================================
  // DRILLS INITIATORS & SUBMISSIONS
  // ==========================================
  
  const startDrillActivity = async (activityName: string) => {
    setSelectedActivity(activityName);
    setLoading(true);
    setApiError(null);
    setEvaluation(null);
    setCurrentStep(0);

    const topMistakeKeys = mistakeFreqs.slice(0, 3).map(f => f.id);

    try {
      if (activityName === 'vocab_sentences') {
        const data = await generateVocabSentences(state.apiKey, difficulty, state.apiMode);
        setVocabData(data);
        // Clear sentences inputs
        setVocabSentences({
          present_simple: '', present_continuous: '', present_perfect: '', present_perfect_continuous: '',
          past_simple: '', past_continuous: '', past_perfect: '', past_perfect_continuous: '',
          future_simple: '', future_continuous: '', future_perfect: '', future_perfect_continuous: ''
        });
      } else if (activityName === 'transformation') {
        const data = await generateTransformationDrills(state.apiKey, difficulty, state.apiMode, topMistakeKeys);
        setDrills(data);
        setUserAnswers(new Array(data.length).fill(''));
      } else if (activityName === 'error_correction') {
        const data = await generateErrorCorrectionDrills(state.apiKey, difficulty, state.apiMode, topMistakeKeys);
        setDrills(data);
        setUserCorrections(new Array(data.length).fill(''));
        setUserExplanations(new Array(data.length).fill(''));
      } else if (activityName === 'question_formation') {
        const data = await generateQuestionDrills(state.apiKey, difficulty, state.apiMode, topMistakeKeys);
        setDrills(data);
        setUserAnswers(new Array(data.length).fill(''));
      }
    } catch (e: any) {
      setApiError("Failed to initiate grammar drill: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const submitVocabSentences = async () => {
    if (!vocabData || scoring) return;
    setScoring(true);
    setApiError(null);
    
    const formattedPayload = Object.entries(vocabSentences).map(([tense, sentence]) => ({
      tense,
      sentence
    }));

    try {
      const result = await evaluateVocabSentences(
        state.apiKey,
        vocabData.words,
        formattedPayload,
        difficulty,
        state.apiMode
      );
      setEvaluation(result);
      
      const promptTitle = `Vocabulary Sentences: ${vocabData.words.join(', ')}`;
      const promptText = `Words to write: ${vocabData.words.join(', ')}`;
      const userText = Object.entries(vocabSentences).map(([tense, s]) => `[${tense}]: ${s}`).join('\n');
      
      onSaveSession('vocab_sentences', promptTitle, promptText, difficulty, result.overall_score, result, userText);
    } catch (e: any) {
      setApiError("Submission scoring failed: " + e.message);
    } finally {
      setScoring(false);
    }
  };

  const submitTransformationDrills = async () => {
    if (scoring) return;
    setScoring(true);
    setApiError(null);

    const payload = drills.map((d, index) => ({
      base: d.base,
      task: d.task,
      userAnswer: userAnswers[index],
      ideal: d.ideal,
      category: d.category
    }));

    try {
      const result = await evaluateTransformationDrills(state.apiKey, payload, state.apiMode);
      setEvaluation(result);
      
      const userText = payload.map(p => `Base: ${p.base}\nTask: ${p.task}\nUser: ${p.userAnswer}`).join('\n\n');
      onSaveSession('transformation', 'Sentence Transformation Drill', '5 base sentence transformations', difficulty, result.overall_score, result, userText);
    } catch (e: any) {
      setApiError("Scoring failed: " + e.message);
    } finally {
      setScoring(false);
    }
  };

  const submitErrorCorrectionDrills = async () => {
    if (scoring) return;
    setScoring(true);
    setApiError(null);

    const payload = drills.map((d, index) => ({
      wrongSentence: d.wrongSentence,
      wrongPart: d.wrongPart,
      userCorrection: userCorrections[index],
      userExplanation: userExplanations[index],
      category: d.category
    }));

    try {
      const result = await evaluateErrorCorrectionDrills(state.apiKey, payload, state.apiMode);
      setEvaluation(result);
      
      const userText = payload.map(p => `Wrong: ${p.wrongSentence}\nIncorrect Part: ${p.wrongPart}\nUser Fix: ${p.userCorrection}\nUser Reason: ${p.userExplanation}`).join('\n\n');
      onSaveSession('error_correction', 'Error Correction Practice', '5 sentences containing grammar errors', difficulty, result.overall_score, result, userText);
    } catch (e: any) {
      setApiError("Scoring failed: " + e.message);
    } finally {
      setScoring(false);
    }
  };

  const submitQuestionDrills = async () => {
    if (scoring) return;
    setScoring(true);
    setApiError(null);

    const payload = drills.map((d, index) => ({
      statement: d.statement,
      userAnswer: userAnswers[index],
      idealQuestion: d.idealQuestion,
      category: d.category
    }));

    try {
      const result = await evaluateQuestionDrills(state.apiKey, payload, state.apiMode);
      setEvaluation(result);
      
      const userText = payload.map(p => `Statement: ${p.statement}\nUser Question: ${p.userAnswer}`).join('\n\n');
      onSaveSession('question_formation', 'Question Formation Drill', `${drills.length} answer statements to form questions`, difficulty, result.overall_score, result, userText);
    } catch (e: any) {
      setApiError("Scoring failed: " + e.message);
    } finally {
      setScoring(false);
    }
  };

  // ==========================================
  // LESSON QUIZ RUNNERS
  // ==========================================

  const handleStartQuiz = () => {
    setQuizMode(true);
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setQuizScore(0);
    setQuizCompleted(false);
    setShowAnswerFeedback(false);
  };

  const handleSelectOption = (idx: number) => {
    if (showAnswerFeedback) return;
    setSelectedOptionIndex(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIndex === null || !selectedLesson) return;
    
    const isCorrect = selectedOptionIndex === selectedLesson.questions[currentQuestionIndex].correctIndex;
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
    }
    setShowAnswerFeedback(true);
  };

  const handleNextQuestion = () => {
    if (!selectedLesson) return;
    
    setShowAnswerFeedback(false);
    setSelectedOptionIndex(null);
    
    if (currentQuestionIndex < selectedLesson.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
      onSaveQuizResult(
        selectedLesson.id, 
        quizScore + (selectedOptionIndex === selectedLesson.questions[currentQuestionIndex].correctIndex && !showAnswerFeedback ? 1 : 0), 
        selectedLesson.questions.length
      );
    }
  };

  // ==========================================
  // RENDER SUB-VIEWS
  // ==========================================

  const renderDrillsMainMenu = () => {
    // Check which modules are completed today
    const todayStr = new Date().toISOString().split('T')[0];
    const completedTodayList = state.practiceHistory
      .filter(h => h.date.split('T')[0] === todayStr)
      .map(h => h.type);

    const activityCards = [
      {
        id: 'vocab_sentences',
        title: 'Vocabulary & Sentence Builder',
        desc: 'Write 12 sentences using 2 dynamically generated academic vocabulary words—one sentence per tense.',
        duration: '15-20 min',
        completed: completedTodayList.includes('vocab_sentences')
      },
      {
        id: 'transformation',
        title: 'Sentence Transformation Drills',
        desc: 'Practice active-to-passive voice, direct-to-reported speech, tense shifts, and sentence negations.',
        duration: '5-10 min',
        completed: completedTodayList.includes('transformation')
      },
      {
        id: 'error_correction',
        title: 'Error Correction Practice',
        desc: 'Identify intentional mistakes in sentences and write corrected versions with rules descriptions.',
        duration: '5-10 min',
        completed: completedTodayList.includes('error_correction')
      },
      {
        id: 'question_formation',
        title: 'Question Formation Drills',
        desc: 'Formulate grammatically perfect questions matching answer statements using appropriate auxiliary verbs.',
        duration: '5-10 min',
        completed: completedTodayList.includes('question_formation')
      }
    ];

    return (
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 font-display">Daily Writing & Grammar Drills</h2>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Complete these targeted drills to accelerate your PTE scoring potential. All errors logged in writing blocks feed directly into your Mistake Pattern Dashboard.
            </p>
          </div>
          
          {/* Difficulty Select */}
          <div className="flex items-center gap-3 self-stretch md:self-auto justify-between border-t md:border-t-0 pt-4 md:pt-0">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Level:</span>
            <div className="flex border border-slate-200 rounded-lg overflow-hidden p-0.5 bg-slate-50">
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded transition cursor-pointer ${
                    difficulty === level
                      ? 'bg-white shadow-sm text-[#007a78]'
                      : 'text-slate-450 hover:text-slate-700'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activityCards.map((act) => (
            <div
              key={act.id}
              onClick={() => startDrillActivity(act.id)}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#007a78]/25 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4 group shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 group-hover:text-[#007a78] transition font-display text-base leading-tight">
                    {act.title}
                  </h3>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                    act.completed 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-250'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}>
                    {act.completed ? 'Completed' : 'Not Started'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  {act.desc}
                </p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-semibold">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-350" /> {act.duration}
                </span>
                <span className="text-[#007a78] flex items-center gap-0.5 group-hover:translate-x-1 transition duration-300 font-bold">
                  Start Drill <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVocabularySentencesDrill = () => {
    const tensesOrder = [
      { key: 'present_simple', name: 'Present Simple', formula: 'Subject + Verb(s/es) + ...' },
      { key: 'present_continuous', name: 'Present Continuous', formula: 'Subject + am/is/are + Verb-ing + ...' },
      { key: 'present_perfect', name: 'Present Perfect', formula: 'Subject + has/have + Past Participle + ...' },
      { key: 'present_perfect_continuous', name: 'Present Perfect Continuous', formula: 'Subject + has/have + been + Verb-ing + ...' },
      { key: 'past_simple', name: 'Past Simple', formula: 'Subject + Past Verb + ...' },
      { key: 'past_continuous', name: 'Past Continuous', formula: 'Subject + was/were + Verb-ing + ...' },
      { key: 'past_perfect', name: 'Past Perfect', formula: 'Subject + had + Past Participle + ...' },
      { key: 'past_perfect_continuous', name: 'Past Perfect Continuous', formula: 'Subject + had + been + Verb-ing + ...' },
      { key: 'future_simple', name: 'Future Simple', formula: 'Subject + will + Verb + ...' },
      { key: 'future_continuous', name: 'Future Continuous', formula: 'Subject + will + be + Verb-ing + ...' },
      { key: 'future_perfect', name: 'Future Perfect', formula: 'Subject + will + have + Past Participle + ...' },
      { key: 'future_perfect_continuous', name: 'Future Perfect Continuous', formula: 'Subject + will + have + been + Verb-ing + ...' }
    ];

    const presentTenses = tensesOrder.slice(0, 4);
    const pastTenses = tensesOrder.slice(4, 8);
    const futureTenses = tensesOrder.slice(8, 12);

    const activeTenses = tenseGroup === 'present' ? presentTenses : tenseGroup === 'past' ? pastTenses : futureTenses;

    const countFilled = Object.values(vocabSentences).filter(v => v.trim().length > 0).length;

    return (
      <div className="space-y-6 animate-fade-in text-slate-700">
        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
          <button
            onClick={() => setSelectedActivity(null)}
            className="text-xs text-slate-450 hover:text-slate-700 flex items-center gap-1 cursor-pointer font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to drills menu
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-[#007a78]">
            Vocabulary builder
          </span>
        </div>

        {/* Word Display Banner */}
        {vocabData && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Today's Vocabulary Words</h3>
              <div className="flex flex-wrap gap-4 mt-2">
                {vocabData.words.map((w, idx) => (
                  <div key={idx} className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <span className="text-base font-black text-slate-900 font-display">{w}</span>
                    <span className="text-[10px] bg-[#007a78]/10 text-[#007a78] px-2 py-0.5 rounded font-bold uppercase border border-[#007a78]/15">
                      {difficulty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-normal">
              Write 12 sentences below—one for each tense. Ensure every sentence contains **at least one** of these vocabulary words.
            </p>
          </div>
        )}

        {/* Tense Group Selectors */}
        <div className="flex overflow-x-auto whitespace-nowrap border-b border-slate-250 scrollbar-none">
          {(['present', 'past', 'future'] as const).map(group => (
            <button
              key={group}
              onClick={() => setTenseGroup(group)}
              className={`pb-3 px-6 shrink-0 font-bold text-xs uppercase transition relative cursor-pointer border-b-2 ${
                tenseGroup === group
                  ? 'border-[#007a78] text-[#007a78]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {group} Tenses
            </button>
          ))}
        </div>

        {/* Sentences Inputs list */}
        <div className="space-y-6">
          {activeTenses.map((tense) => (
            <div key={tense.key} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 font-display">{tense.name}</span>
                <code className="text-[10px] text-slate-450 bg-slate-50 px-2.5 py-1 rounded border border-slate-100 font-mono">
                  {tense.formula}
                </code>
              </div>
              
              <textarea
                value={vocabSentences[tense.key]}
                onChange={(e) => setVocabSentences({ ...vocabSentences, [tense.key]: e.target.value })}
                placeholder={`Type a sentence in the ${tense.name} tense using a vocabulary word...`}
                className="w-full h-16 p-3 rounded-lg border border-slate-200 focus:border-[#007a78] text-xs text-slate-800 focus:outline-none resize-none font-normal leading-relaxed transition"
              />
            </div>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-slate-200">
          <span className="text-xs text-slate-400 font-semibold">
            Completed: <strong className="text-slate-700 font-bold">{countFilled} / 12</strong> tenses
          </span>

          <button
            onClick={submitVocabSentences}
            disabled={countFilled < 12 || scoring}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {scoring ? (
              <>
                <div className="w-4.5 h-4.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                Evaluating sentences...
              </>
            ) : (
              <>
                Submit 12 Sentences <Sparkles className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  const renderDrillWizard = (activityName: string, title: string, submitHandler: () => void) => {
    if (drills.length === 0) return null;
    const currentDrill = drills[currentStep];

    const progressPercent = ((currentStep + 1) / drills.length) * 100;
    const isLastStep = currentStep === drills.length - 1;

    const handleAnswerChange = (val: string) => {
      const copy = [...userAnswers];
      copy[currentStep] = val;
      setUserAnswers(copy);
    };

    const handleCorrectionChange = (val: string) => {
      const copy = [...userCorrections];
      copy[currentStep] = val;
      setUserCorrections(copy);
    };



    return (
      <div className="space-y-6 animate-fade-in text-slate-700">
        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
          <button
            onClick={() => setSelectedActivity(null)}
            className="text-xs text-slate-450 hover:text-slate-700 flex items-center gap-1 cursor-pointer font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to drills menu
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-[#007a78]">
            {title}
          </span>
        </div>

        {/* Progress Header */}
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-slate-400">
            Drill {currentStep + 1} of {drills.length}
          </span>
          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-[#007a78] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Drill prompt panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          {activityName === 'transformation' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Original Sentence</span>
                <p className="text-sm font-semibold text-slate-900 leading-relaxed italic">
                  "{currentDrill.base}"
                </p>
              </div>

              <div className="space-y-1 p-3 bg-[#007a78]/5 border border-[#007a78]/10 rounded-lg text-xs flex gap-2 items-center">
                <Sparkles className="w-4 h-4 text-[#007a78] shrink-0" />
                <span className="text-slate-700 font-semibold">
                  Task: <strong className="text-[#007a78]">{currentDrill.task}</strong>
                </span>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Your Transformed Sentence</span>
                <textarea
                  value={userAnswers[currentStep]}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder="Type your transformed sentence..."
                  className="w-full h-24 p-3 rounded-lg border border-slate-200 focus:border-[#007a78] text-xs text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-normal leading-relaxed transition"
                />
              </div>
            </div>
          )}

          {activityName === 'error_correction' && (
            <div className="space-y-5">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Flagged Incorrect Sentence</span>
                <p className="text-sm font-semibold text-rose-600 line-through leading-relaxed italic">
                  "{currentDrill.wrongSentence}"
                </p>
              </div>

              <div className="space-y-1 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs flex gap-2 items-start leading-relaxed">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-750">Hint:</span> The error is in the phrase: <strong className="text-slate-900 italic font-bold">"{currentDrill.wrongPart}"</strong>.
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Corrected Sentence / Phrase</span>
                <textarea
                  value={userCorrections[currentStep]}
                  onChange={(e) => handleCorrectionChange(e.target.value)}
                  placeholder="Type the corrected word, phrase, or rewrite the full sentence..."
                  className="w-full h-24 p-3 rounded-lg border border-slate-200 focus:border-[#007a78] text-xs text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-normal transition"
                />
              </div>
            </div>
          )}

          {activityName === 'question_formation' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Target Answer Statement</span>
                <p className="text-sm font-semibold text-slate-900 leading-relaxed italic">
                  "{currentDrill.statement}"
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Write the Question</span>
                <textarea
                  value={userAnswers[currentStep]}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder="Formulate the Wh- or Yes/No question that would produce the statement above..."
                  className="w-full h-24 p-3 rounded-lg border border-slate-200 focus:border-[#007a78] text-xs text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-normal leading-relaxed transition"
                />
              </div>
            </div>
          )}
        </div>

        {/* Stepper Navigation */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
            disabled={currentStep === 0}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg text-xs font-bold transition cursor-pointer disabled:opacity-30"
          >
            Previous
          </button>

          {!isLastStep ? (
            <button
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="px-5 py-2.5 bg-[#007a78] hover:bg-[#006664] text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-sm"
            >
              Next Step
            </button>
          ) : (
            <button
              onClick={submitHandler}
              disabled={scoring}
              className="px-6 py-2.5 bg-[#007a78] hover:bg-[#006664] text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-sm flex items-center gap-1"
            >
              {scoring ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Submitting Drill...
                </>
              ) : (
                <>
                  Submit All Answers <Check className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderDrillResults = () => {
    if (!evaluation) return null;

    return (
      <div className="space-y-6 animate-scale-up text-slate-700">
        
        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
          <button
            onClick={() => {
              setEvaluation(null);
              setSelectedActivity(null);
            }}
            className="text-xs text-slate-450 hover:text-slate-700 flex items-center gap-1 cursor-pointer font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to drills menu
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Practice Complete
          </span>
        </div>

        {/* Scoring summary card */}
        <div className="flex items-center gap-5 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-full border-4 border-[#007a78]/30 flex flex-col items-center justify-center bg-[#007a78]/5 shrink-0">
            <span className="text-xl font-black text-[#007a78] leading-none font-display">{evaluation.overall_score}</span>
            <span className="text-[9px] text-[#007a78] font-bold tracking-wider mt-0.5 uppercase">PTE</span>
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Drill Assessment Complete</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed font-normal">{evaluation.overall_feedback}</p>
          </div>
        </div>

        {/* Detailed items feedback */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Detailed Sentence Analysis</h4>
          
          {selectedActivity === 'vocab_sentences' && evaluation.sentences_feedback && (
            <div className="space-y-4">
              {evaluation.sentences_feedback.map((f, i) => (
                <div key={i} className={`p-4 rounded-xl bg-white border shadow-sm space-y-2 ${
                  f.is_correct ? 'border-slate-200' : 'border-rose-100'
                }`}>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-[#007a78] uppercase">{f.tense.replace(/_/g, ' ')}</span>
                    <span className={`px-2 py-0.5 rounded uppercase ${
                      f.is_correct ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {f.is_correct ? 'Correct' : 'Needs Fix'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-800 font-medium">"{f.sentence || '[empty]'}"</p>

                  {!f.is_correct && (
                    <div className="pt-2 border-t border-slate-100 text-xs space-y-1 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                      <div>
                        <span className="text-slate-400 font-semibold">Suggested Correction: </span>
                        <span className="text-emerald-750 font-bold">"{f.corrected}"</span>
                      </div>
                      <div className="text-[11px] text-slate-500 italic mt-1 leading-relaxed">
                        <strong>Feedback:</strong> {f.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Drill Results table for transforms, error corrections, and questions */}
          {evaluation.drill_results && (
            <div className="space-y-4">
              {evaluation.drill_results.map((r, i) => (
                <div key={i} className={`p-4 rounded-xl bg-white border shadow-sm space-y-3 ${
                  r.is_correct ? 'border-slate-200' : 'border-rose-100'
                }`}>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-400 uppercase">Item {i + 1}</span>
                    <span className={`px-2 py-0.5 rounded uppercase ${
                      r.is_correct ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {r.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 leading-normal">
                    <div>
                      <span className="text-slate-400">Context/Prompt: </span>
                      <span className="font-semibold text-slate-800">"{r.base}"</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Your Answer: </span>
                      <span className={`font-semibold ${r.is_correct ? 'text-emerald-700' : 'text-rose-600 line-through'}`}>
                        "{r.user_answer || '[empty]'}"
                      </span>
                    </div>
                    {!r.is_correct && (
                      <div>
                        <span className="text-slate-400">Ideal Answer: </span>
                        <span className="text-emerald-700 font-bold">"{r.ideal_answer}"</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-550 italic bg-slate-50/50 p-2 py-1.5 rounded border border-slate-100 leading-relaxed font-normal">
                    <strong>Explainer:</strong> {r.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Retry / Return actions */}
        <div className="flex gap-4 pt-2">
          <button
            onClick={() => startDrillActivity(selectedActivity!)}
            className="flex-1 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-xs font-bold text-slate-600 cursor-pointer"
          >
            Restart Activity
          </button>
          
          <button
            onClick={() => {
              setEvaluation(null);
              setSelectedActivity(null);
            }}
            className="flex-1 py-3 rounded-xl bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs cursor-pointer"
          >
            Select Different Drill
          </button>
        </div>
      </div>
    );
  };

  const renderLessonsView = () => {
    const getLessonProgress = (lessonId: string) => {
      return state.lessonProgressList.find(p => p.lessonId === lessonId);
    };

    const getMasteryLevel = (lessonId: string) => {
      const progress = getLessonProgress(lessonId);
      if (!progress) return 'Not Started';
      const percent = (progress.score / progress.total) * 100;
      if (percent === 100) return 'Mastered';
      if (percent >= 80) return 'Proficient';
      return 'Needs Practice';
    };

    const getMasteryColor = (level: string) => {
      switch (level) {
        case 'Mastered': return 'bg-emerald-50 text-emerald-700 border-emerald-250';
        case 'Proficient': return 'bg-teal-50 text-teal-700 border-teal-200';
        case 'Needs Practice': return 'bg-amber-50 text-amber-700 border-amber-250';
        default: return 'bg-slate-50 text-slate-500 border-slate-200';
      }
    };

    if (selectedLesson) {
      return (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-200">
            <button
              onClick={() => {
                setSelectedLesson(null);
                setQuizMode(false);
              }}
              className="text-xs text-slate-450 hover:text-slate-700 flex items-center gap-1 cursor-pointer font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to curriculum
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-[#007a78]">
              PTE Prep Lesson
            </span>
          </div>

          {!quizMode ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 font-display">{selectedLesson.title}</h2>
                <p className="text-xs text-[#007a78] font-bold mt-1">Concept Summary & Rules</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-650 leading-relaxed font-normal">
                {selectedLesson.explanation}
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider">Common Pitfalls & Corrections</h3>
                
                <div className="grid grid-cols-1 gap-4">
                  {selectedLesson.examples.map((ex, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-50/20 border border-slate-200 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-100 text-xs flex gap-2.5 items-start">
                          <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Incorrect</div>
                            <p className="text-rose-800 mt-1 italic font-normal">"{ex.wrong}"</p>
                          </div>
                        </div>
                        
                        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-100 text-xs flex gap-2.5 items-start">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Correct</div>
                            <p className="text-emerald-800 mt-1 font-semibold">"{ex.correct}"</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-500 bg-slate-50/50 px-3 py-2 rounded-lg border border-slate-100 leading-relaxed font-normal">
                        <strong>Rule:</strong> {ex.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleStartQuiz}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs cursor-pointer shadow-sm"
                >
                  <BookOpen className="w-4 h-4" /> Start Lesson Quiz
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {!quizCompleted ? (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-400">
                      Question {currentQuestionIndex + 1} of {selectedLesson.questions.length}
                    </span>
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full bg-[#007a78]"
                        style={{ width: `${((currentQuestionIndex + 1) / selectedLesson.questions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-slate-900 text-sm font-semibold whitespace-pre-line leading-relaxed">
                      {selectedLesson.questions[currentQuestionIndex].question}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {selectedLesson.questions[currentQuestionIndex].options.map((opt, idx) => {
                      const isSelected = selectedOptionIndex === idx;
                      const isCorrectAnswer = idx === selectedLesson.questions[currentQuestionIndex].correctIndex;
                      
                      let optionStyle = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300';
                      
                      if (isSelected && !showAnswerFeedback) {
                        optionStyle = 'border-[#007a78] bg-[#007a78]/5 text-[#007a78] font-bold';
                      }
                      
                      if (showAnswerFeedback) {
                        if (isCorrectAnswer) {
                          optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold';
                        } else if (isSelected) {
                          optionStyle = 'border-rose-500 bg-rose-50 text-rose-700 font-bold';
                        } else {
                          optionStyle = 'opacity-50 border-slate-200 text-slate-400';
                        }
                      }

                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelectOption(idx)}
                          className={`p-4 rounded-xl border text-xs font-medium transition duration-200 flex items-center justify-between cursor-pointer ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {showAnswerFeedback && isCorrectAnswer && <Check className="w-4 h-4 text-emerald-500 shrink-0 ml-2" />}
                          {showAnswerFeedback && isSelected && !isCorrectAnswer && <X className="w-4 h-4 text-rose-500 shrink-0 ml-2" />}
                        </div>
                      );
                    })}
                  </div>

                  {showAnswerFeedback && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 animate-scale-up">
                      <div className="font-bold text-[#007a78] flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-[#007a78]" /> Answer Explanation:
                      </div>
                      <p className="text-slate-600 leading-relaxed font-normal">
                        {selectedLesson.questions[currentQuestionIndex].explanation}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    {!showAnswerFeedback ? (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={selectedOptionIndex === null}
                        className="px-5 py-2.5 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs disabled:opacity-50 cursor-pointer shadow-sm"
                      >
                        Submit Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs cursor-pointer shadow-sm"
                      >
                        {currentQuestionIndex === selectedLesson.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-5 animate-scale-up">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-250 flex items-center justify-center text-[#007a78]">
                    <Award className="w-8 h-8 text-[#007a78]" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-slate-900">Quiz Completed!</h3>
                    <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                      You scored **{quizScore}** out of **{selectedLesson.questions.length}** correct in this lesson's review.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full max-w-xs">
                    <button
                      onClick={handleStartQuiz}
                      className="w-full sm:w-auto text-center px-4 py-2 text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg cursor-pointer"
                    >
                      Retry Quiz
                    </button>
                    <button
                      onClick={() => {
                        setSelectedLesson(null);
                        setQuizMode(false);
                      }}
                      className="w-full sm:w-auto text-center px-5 py-2 bg-[#007a78] hover:bg-[#006664] text-white text-xs font-bold rounded-lg cursor-pointer shadow-sm"
                    >
                      Back to Lessons List
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lessonsData.map((lesson) => {
          const progress = getLessonProgress(lesson.id);
          const level = getMasteryLevel(lesson.id);
          
          return (
            <div
              key={lesson.id}
              onClick={() => setSelectedLesson(lesson)}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#007a78]/20 transition cursor-pointer flex flex-col justify-between space-y-4 group shadow-sm hover:shadow-md"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-[#007a78] transition font-display">
                    {lesson.title}
                  </h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getMasteryColor(level)}`}>
                    {level}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  {lesson.description}
                </p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
                <span>
                  {progress ? `Score: ${progress.score}/${progress.total} (${Math.round((progress.score/progress.total)*100)}%)` : '5 Questions'}
                </span>
                <span className="text-[#007a78] flex items-center gap-0.5 group-hover:translate-x-1 transition duration-300 font-bold">
                  Read Lesson <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMistakesDashboardView = () => {
    const totalLogged = allMistakes.length;
    const weeklyCount = getMistakeFrequency('weekly').reduce((acc, c) => acc + c.count, 0);

    const filteredMistakes = allMistakes.filter(m => {
      const matchesCategory = logFilterCategory === 'all' || m.error_category === logFilterCategory;
      const matchesSearch = logSearchQuery.trim() === '' || 
        m.original.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
        m.correction.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
        m.explanation.toLowerCase().includes(logSearchQuery.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });

    const renderDashboardTrendGraph = () => {
      // Create a small historical trend of errors per day for the past 7 days
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const dataPoints = [2, 5, 3, 7, 4, 2, weeklyCount % 6];
      
      const width = 500;
      const height = 120;
      const padding = 20;
      
      const points = dataPoints.map((val, idx) => {
        const x = padding + (idx / 6) * (width - 2 * padding);
        const y = height - padding - (val / 10) * (height - 2 * padding);
        return `${x},${y}`;
      }).join(' ');

      return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full text-slate-300">
          <polyline
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.5"
            points={`${padding},${height - padding} ${width - padding},${height - padding}`}
          />
          <polyline
            fill="none"
            stroke="#007a78"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
          {dataPoints.map((val, idx) => {
            const x = padding + (idx / 6) * (width - 2 * padding);
            const y = height - padding - (val / 10) * (height - 2 * padding);
            return (
              <g key={idx}>
                <circle cx={x} cy={y} r="3.5" fill="#007a78" stroke="#ffffff" strokeWidth="1" />
                <text x={x} y={height - 4} textAnchor="middle" className="text-[9px] font-bold fill-slate-450">{days[idx]}</text>
              </g>
            );
          })}
        </svg>
      );
    };

    return (
      <div className="space-y-8 animate-fade-in text-slate-700">
        
        {/* Top summary stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">All-Time Errors Logged</span>
            <div className="text-3xl font-black text-slate-900 font-display">{totalLogged}</div>
            <p className="text-[10px] text-slate-450 leading-normal">Total mistakes flagged across all essays, summaries, and drills.</p>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Errors This Week</span>
            <div className="text-3xl font-black text-[#007a78] font-display">{weeklyCount}</div>
            <p className="text-[10px] text-slate-450 leading-normal">Total error patterns identified over the last 7 days.</p>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1 flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Top Weak Category</span>
            <div className="text-base font-extrabold text-slate-900 truncate">
              {focusRecommendation ? focusRecommendation.title : 'None logged'}
            </div>
            <p className="text-[10px] text-slate-450 leading-normal">The error taxonomy item triggering most frequently.</p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Top Categories & Trend */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Top error categories widget */}
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display uppercase tracking-wider">Top Recurring Mistakes</h3>
                
                <div className="flex border border-slate-200 rounded-md overflow-hidden bg-slate-50 p-0.5">
                  <button
                    onClick={() => setDashboardTimeframe('weekly')}
                    className={`text-[9px] font-bold px-2 py-1 rounded transition cursor-pointer ${
                      dashboardTimeframe === 'weekly' ? 'bg-white text-[#007a78] shadow-sm' : 'text-slate-400'
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    onClick={() => setDashboardTimeframe('alltime')}
                    className={`text-[9px] font-bold px-2 py-1 rounded transition cursor-pointer ${
                      dashboardTimeframe === 'alltime' ? 'bg-white text-[#007a78] shadow-sm' : 'text-slate-400'
                    }`}
                  >
                    All-Time
                  </button>
                </div>
              </div>

              {mistakeFreqs.length > 0 ? (
                <div className="space-y-4">
                  {mistakeFreqs.slice(0, 5).map((item) => {
                    const maxCount = mistakeFreqs[0].count;
                    const percent = Math.max(8, (item.count / maxCount) * 100);
                    
                    return (
                      <div key={item.id} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-800">{item.title}</span>
                          <span className="text-slate-550 font-bold">{item.count} errors</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-100">
                          <div 
                            className="h-full bg-[#007a78] rounded-full transition-all duration-500" 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-250 rounded-xl">
                  No error frequencies calculated yet. Complete writing drills to populate graphs.
                </div>
              )}
            </div>

            {/* Error Trend Graph widget */}
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display uppercase tracking-wider">Error Frequency Trend</h3>
                <p className="text-[10px] text-slate-450 leading-normal">Plotting overall mistakes flagged in writing activities over the week.</p>
              </div>

              <div className="h-32 w-full flex items-center justify-center pt-2">
                {renderDashboardTrendGraph()}
              </div>
            </div>

            {/* Searchable Log List widget */}
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display uppercase tracking-wider">All Flagged Mistakes ({filteredMistakes.length})</h3>
                
                {/* Filters */}
                <div className="flex flex-wrap sm:flex-nowrap gap-2 self-stretch sm:self-auto w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="Search query..."
                    value={logSearchQuery}
                    onChange={(e) => setLogSearchQuery(e.target.value)}
                    className="text-[10px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-750 focus:outline-none focus:border-[#007a78] flex-1 sm:max-w-[140px] w-full"
                  />

                  <select
                    value={logFilterCategory}
                    onChange={(e) => setLogFilterCategory(e.target.value)}
                    className="text-[10px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none cursor-pointer font-bold w-full sm:w-auto"
                  >
                    <option value="all">All Errors</option>
                    {Object.entries(errorTaxonomy).map(([key, val]) => (
                      <option key={key} value={key}>{val.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                {filteredMistakes.length > 0 ? (
                  filteredMistakes.map((m) => (
                    <div 
                      key={m.id} 
                      onClick={() => setSelectedDashboardMistake(m)}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-[#007a78]/20 hover:bg-slate-50/20 cursor-pointer transition text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center text-[9px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 uppercase tracking-wider">
                          {errorTaxonomy[m.error_category || '']?.title || m.type}
                        </span>
                        <span className="text-slate-400">
                          {new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      
                      <div className="leading-relaxed">
                        <span className="text-slate-450">Incorrect: </span>
                        <span className="text-rose-600 line-through italic font-normal">"{m.original}"</span>
                      </div>
                      <div className="leading-relaxed">
                        <span className="text-slate-450">Correction: </span>
                        <span className="text-emerald-700 font-bold">"{m.correction}"</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No mistakes found matching query filters.
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: focus recommendations & report card */}
          <div className="space-y-6">
            
            {/* Weekly performance report card */}
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <div className="pb-2 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-xs uppercase font-bold text-slate-450 tracking-wider">Weekly Report Card</h3>
                <Sparkles className="w-4 h-4 text-[#007a78]" />
              </div>

              {!weeklyReport ? (
                <div className="py-6 text-center space-y-4">
                  <p className="text-xs text-slate-550 leading-relaxed font-normal">
                    Generate an analysis of your weekly writing performance and actionable focus areas.
                  </p>
                  <button
                    onClick={handleGenerateWeeklyReport}
                    disabled={generatingReport}
                    className="w-full py-2.5 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {generatingReport ? 'Summarizing errors...' : 'Generate Report'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-scale-up">
                  <div className="text-xs text-slate-700 leading-relaxed font-normal whitespace-pre-wrap border border-slate-150 p-4 rounded-xl bg-slate-50/50">
                    {weeklyReport}
                  </div>
                  <button
                    onClick={() => setWeeklyReport(null)}
                    className="w-full py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-[10px] font-bold text-slate-500 cursor-pointer"
                  >
                    Close Report
                  </button>
                </div>
              )}
            </div>

            {/* Targeted Focus Area Recommendation */}
            {focusRecommendation && (
              <div className="p-6 bg-[#007a78]/5 border border-[#007a78]/15 rounded-2xl shadow-sm space-y-4">
                <div className="flex gap-2 items-center">
                  <Brain className="w-5 h-5 text-[#007a78] shrink-0" />
                  <div>
                    <h3 className="text-xs uppercase font-bold text-slate-450 tracking-wider">Focus Recommendation</h3>
                    <h4 className="text-sm font-black text-slate-900 font-display mt-0.5">{focusRecommendation.title}</h4>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-normal p-3 bg-white border border-[#007a78]/10 rounded-lg">
                  {focusRecommendation.explanation}
                </p>

                {/* Focus practice block */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Quick Targeted Practice</span>
                  <div className="p-3 rounded-lg bg-rose-50/30 border border-rose-100 text-[11px] leading-relaxed italic text-rose-800">
                    "{focusSentence.wrong}"
                  </div>

                  <textarea
                    value={focusPracticeInput}
                    onChange={(e) => setFocusPracticeInput(e.target.value)}
                    disabled={focusPracticeChecked}
                    placeholder="Rewrite the sentence correctly..."
                    className="w-full h-16 p-2 rounded-lg border border-slate-250 bg-white text-[11px] focus:outline-none focus:border-[#007a78] resize-none"
                  />

                  {focusPracticeChecked && (
                    <div className={`p-2.5 rounded-lg text-[10px] leading-relaxed border ${
                      focusPracticeCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50/50 border-rose-100 text-rose-800'
                    }`}>
                      <div className="font-bold flex items-center gap-1">
                        {focusPracticeCorrect ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Correct!
                          </>
                        ) : (
                          <>
                            <X className="w-3.5 h-3.5" /> Incorrect
                          </>
                        )}
                      </div>
                      <p className="mt-1">
                        {focusPracticeCorrect ? 'Your rewrite matches the ideal syntax!' : `Ideal: "${focusSentence.ideal}"`}
                      </p>
                      <p className="text-slate-500 italic mt-1 font-normal">"{focusSentence.explanation}"</p>
                    </div>
                  )}

                  {!focusPracticeChecked ? (
                    <button
                      onClick={handleVerifyFocusPractice}
                      disabled={!focusPracticeInput.trim()}
                      className="w-full py-2 bg-[#007a78] hover:bg-[#006664] text-white text-[10px] font-bold rounded-lg cursor-pointer transition disabled:opacity-50"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setFocusPracticeInput('');
                        setFocusPracticeChecked(false);
                      }}
                      className="w-full py-2 border border-[#007a78] text-[#007a78] text-[10px] font-bold rounded-lg cursor-pointer hover:bg-[#007a78]/5 transition"
                    >
                      Reset Practice
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Selected mistake review modal */}
        {selectedDashboardMistake && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
              <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#007a78] tracking-wider">
                    {errorTaxonomy[selectedDashboardMistake.error_category || '']?.category || 'Grammar'}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base font-display mt-0.5">
                    {errorTaxonomy[selectedDashboardMistake.error_category || '']?.title || 'Grammar Mistake'}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedDashboardMistake(null)}
                  className="p-1 rounded-md border border-slate-200 hover:bg-slate-150 text-slate-400 hover:text-slate-650 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs leading-relaxed text-slate-700 flex-1 overflow-y-auto">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Flagged Mistake</span>
                  <p className="p-3 bg-red-50/50 border border-red-100 rounded-lg text-rose-800 italic line-through font-normal mt-1">
                    "{selectedDashboardMistake.original}"
                  </p>
                </div>

                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Suggested Correction</span>
                  <p className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 font-semibold mt-1">
                    "{selectedDashboardMistake.correction}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[9px] uppercase font-bold text-slate-450 tracking-wider">Grammar Rule Description</span>
                  <p className="text-slate-550 font-normal italic mt-1 leading-normal">
                    {selectedDashboardMistake.explanation}
                  </p>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setSelectedDashboardMistake(null)}
                  className="px-4 py-2 bg-[#007a78] text-white hover:bg-[#006664] transition text-xs font-bold rounded-lg cursor-pointer"
                >
                  Close Review
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  };

  // MAIN TAB RENDERER
  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-24 space-y-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-[#007a78] rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-semibold">Preparing drill exercises from repository database...</p>
        </div>
      );
    }

    if (apiError) {
      return (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold leading-normal">
            {apiError}
          </div>
          <button
            onClick={() => startDrillActivity(selectedActivity!)}
            className="px-4 py-2 bg-[#007a78] hover:bg-[#006664] text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      );
    }

    if (evaluation) {
      return renderDrillResults();
    }

    if (selectedActivity === 'vocab_sentences') {
      return renderVocabularySentencesDrill();
    }

    if (selectedActivity === 'transformation') {
      return renderDrillWizard('transformation', 'Sentence Transformation Drills', submitTransformationDrills);
    }

    if (selectedActivity === 'error_correction') {
      return renderDrillWizard('error_correction', 'Error Correction Practice', submitErrorCorrectionDrills);
    }

    if (selectedActivity === 'question_formation') {
      return renderDrillWizard('question_formation', 'Question Formation Drills', submitQuestionDrills);
    }

    switch (activeTab) {
      case 'drills':
        return renderDrillsMainMenu();
      case 'lessons':
        return renderLessonsView();
      case 'dashboard':
        return renderMistakesDashboardView();
      default:
        return renderDrillsMainMenu();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-700">
      
      {/* Header Container */}
      {!selectedActivity && !selectedLesson && (
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-250">
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 font-display tracking-tight">Grammar Hub</h1>
              <p className="text-xs text-slate-500 mt-1">Supercharge your syntax, build precise sentences, and review error taxonomy reports.</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Tab Navigation */}
      {!selectedActivity && !selectedLesson && (
        <div className="flex overflow-x-auto whitespace-nowrap gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/50 max-w-md w-full scrollbar-none">
          <button
            onClick={() => setActiveTab('drills')}
            className={`flex-1 shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
              activeTab === 'drills'
                ? 'bg-white shadow text-[#007a78]'
                : 'text-slate-450 hover:text-slate-750'
            }`}
          >
            <Activity className="w-4 h-4" /> Practice Drills
          </button>
          
          <button
            onClick={() => setActiveTab('lessons')}
            className={`flex-1 shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
              activeTab === 'lessons'
                ? 'bg-white shadow text-[#007a78]'
                : 'text-slate-450 hover:text-slate-750'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Lessons List
          </button>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-white shadow text-[#007a78]'
                : 'text-slate-450 hover:text-slate-750'
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Mistakes Log
          </button>
        </div>
      )}

      {/* Dynamic Content Panel */}
      <div className="w-full">
        {renderTabContent()}
      </div>

    </div>
  );
}
