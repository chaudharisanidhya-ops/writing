import { useState, useEffect, useRef } from 'react';
import type { Difficulty, ScoringResult, AppState } from '../types';
import { generateSWT, evaluateSWT } from '../services/aiService';
import { Clock, Scissors, Copy, Clipboard, Check, Lightbulb, ArrowLeft } from 'lucide-react';

interface SWTPracticeProps {
  state: AppState;
  onSaveSession: (type: 'swt', promptTitle: string, promptText: string, difficulty: Difficulty, score: number, details: ScoringResult, userText: string) => void;
  onNavigateHome: () => void;
  initialDifficulty?: Difficulty;
}

export default function SWTPractice({ state, onSaveSession, initialDifficulty }: SWTPracticeProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty || 'medium');
  const [passage, setPassage] = useState<{ title: string; text: string; theme: string; id: string; modelSummary: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [isTimerActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [timerRunning, setTimerRunning] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [evaluation, setEvaluation] = useState<ScoringResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  // Load passage
  const loadPassage = async (selectedDifficulty: Difficulty) => {
    setLoading(true);
    setApiError(null);
    setEvaluation(null);
    setSummaryText('');
    setTimeLeft(600);
    setTimerRunning(false);
    
    try {
      const data = await generateSWT(state.apiKey, state.usedContentLog, selectedDifficulty, state.apiMode);
      setPassage(data);
      if (isTimerActive) {
        setTimerRunning(true);
      }
    } catch (error: any) {
      setApiError('Failed to fetch practice passage: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadPassage(difficulty);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer runner
  useEffect(() => {
    if (timerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      handleSubmit();
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning, timeLeft]);

  // Word count parser
  const getWordCount = (text: string) => {
    const clean = text.trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(w => w.length > 0).length;
  };

  const getSentenceCount = (text: string) => {
    const clean = text.trim();
    if (!clean) return 0;
    return clean.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  };

  const wordCount = getWordCount(summaryText);
  const sentenceCount = getSentenceCount(summaryText);

  // Submissions
  const handleSubmit = async () => {
    if (!passage || !summaryText.trim() || scoring) return;
    
    setScoring(true);
    setApiError(null);
    setTimerRunning(false);

    try {
      const result = await evaluateSWT(state.apiKey, passage.text, summaryText, state.apiMode);
      setEvaluation(result);
      onSaveSession('swt', passage.title, passage.text, difficulty, result.overall_score, result, summaryText);
    } catch (error: any) {
      setApiError('Scoring failed: ' + error.message);
      setTimerRunning(isTimerActive);
    } finally {
      setScoring(false);
    }
  };

  // Formatter for minutes/seconds
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')} : ${secs.toString().padStart(2, '0')}`;
  };

  // Form criteria validation rules colors
  const isWordCountValid = wordCount >= 5 && wordCount <= 75;
  const isSentenceCountValid = sentenceCount === 1;
  const passingConstraints = isWordCountValid && isSentenceCountValid;

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Title Header Row */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Summarize Written Text</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">Read the passage below and summarize it in one sentence of 5-75 words.</p>
        </div>

        {/* Difficulty Controls (Navigation Links layout matching screenshot 2) */}
        <div className="flex items-center gap-4">
          {(['easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              onClick={() => {
                setDifficulty(diff);
                loadPassage(diff);
              }}
              disabled={loading || scoring}
              className={`text-xs font-bold uppercase pb-1 transition cursor-pointer disabled:opacity-50 border-b-2 ${
                difficulty === diff 
                  ? 'border-[#007a78] text-[#007a78]' 
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {apiError}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-[#007a78] rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Generating fresh academic passage and guidelines...</p>
        </div>
      ) : passage ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Passage Card (taking up 7 cols) */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-slate-900 font-display leading-tight">
                {passage.title}
              </h2>
              
              <div className="text-base text-slate-800 leading-relaxed font-normal space-y-4">
                {passage.text.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Timer, Input, and Tip Cards (taking up 5 cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-5">
            {!evaluation ? (
              <>
                {/* Time Remaining Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Time Remaining</span>
                  </div>
                  <span className="text-xl font-extrabold text-[#007a78] font-mono tracking-wide">
                    {formatTime(timeLeft)}
                  </span>
                </div>

                {/* Your Summary Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Your Summary</span>
                    <div className="flex items-center gap-3 text-slate-400">
                      <Scissors className="w-3.5 h-3.5 hover:text-slate-600 cursor-pointer" />
                      <Copy className="w-3.5 h-3.5 hover:text-slate-600 cursor-pointer" onClick={() => navigator.clipboard.writeText(summaryText)} />
                      <Clipboard className="w-3.5 h-3.5 hover:text-slate-600 cursor-pointer" />
                    </div>
                  </div>

                  <textarea
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    disabled={scoring}
                    placeholder="Type your summary here..."
                    className="w-full h-44 p-3 rounded-lg border border-slate-200 focus:border-[#007a78] text-sm text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-normal leading-relaxed transition"
                  />

                  {/* Indicators / Counters */}
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <div className="flex gap-4 text-slate-400">
                      <span>Word Count <strong className="text-slate-700 font-bold">{wordCount} / 75</strong></span>
                      <span>Sentences <strong className="text-slate-700 font-bold">{sentenceCount} / 1</strong></span>
                    </div>

                    {passingConstraints ? (
                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Passing constraints
                      </span>
                    ) : (
                      <span className="text-amber-600 font-bold">Constraints not met</span>
                    )}
                  </div>
                </div>

                {/* Submit for AI Review Button */}
                <button
                  onClick={handleSubmit}
                  disabled={scoring || !summaryText.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#007a78] hover:bg-[#006664] text-white transition font-bold disabled:opacity-50 cursor-pointer text-sm shadow-sm"
                >
                  {scoring ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      AI Evaluator Scoring...
                    </>
                  ) : (
                    <>
                      Submit for AI Review <ArrowLeft className="w-4 h-4 rotate-180 stroke-[2.5]" />
                    </>
                  )}
                </button>

                {/* Pro Tip Card */}
                <div className="bg-[#FAF7F5] border-l-4 border-[#007a78] rounded-r-xl p-4 shadow-sm flex gap-3.5 items-start">
                  <Lightbulb className="w-5 h-5 text-[#007a78] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-800">Pro Tip</div>
                    <p className="text-xs text-slate-500 leading-relaxed font-normal">
                      Remember to use complex or compound sentences to link multiple ideas while ensuring your summary ends with a single period.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              /* Evaluation Results Report in Light Theme */
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 animate-scale-up">
                
                {/* Score Circle Banner */}
                <div className="flex items-center gap-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-16 h-16 rounded-full border-4 border-[#007a78]/30 flex flex-col items-center justify-center bg-[#007a78]/5 shrink-0">
                    <span className="text-xl font-black text-[#007a78] leading-none font-display">{evaluation.overall_score}</span>
                    <span className="text-[9px] text-[#007a78] font-bold tracking-wider mt-0.5 uppercase">PTE</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Evaluation Complete</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-normal">{evaluation.overall_feedback}</p>
                  </div>
                </div>

                {/* Rubrics breakdown */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Rubric Breakdown</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                      <div className="text-[9px] text-slate-400 font-semibold uppercase">Content</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.content_score} / 2</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                      <div className="text-[9px] text-slate-400 font-semibold uppercase">Form</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.form_score} / 1</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                      <div className="text-[9px] text-slate-400 font-semibold uppercase">Grammar</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.grammar_score} / 2</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                      <div className="text-[9px] text-slate-400 font-semibold uppercase">Vocab</div>
                      <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.vocabulary_score} / 2</div>
                    </div>
                  </div>
                </div>

                {/* Errors list */}
                {evaluation.mistakes && evaluation.mistakes.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Errors Flagged ({evaluation.mistakes.length})</h4>
                    <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                      {evaluation.mistakes.map((m, idx) => (
                        <div key={idx} className="p-3.5 rounded-lg bg-red-50/50 border border-red-100 text-xs space-y-1.5 leading-relaxed">
                          <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 border border-red-200 rounded uppercase">
                            {m.type}
                          </span>
                          <div>
                            <span className="text-slate-400 font-medium">Original: </span>
                            <span className="text-red-600 line-through">{m.original || '[empty]'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-medium">Correction: </span>
                            <span className="text-emerald-600 font-semibold">{m.correction}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-100 mt-0.5">{m.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-700 font-semibold text-center flex items-center justify-center gap-1">
                    <Check className="w-4 h-4 text-emerald-500 stroke-[3]" /> Perfect! No grammar or spelling errors flagged.
                  </div>
                )}

                {/* Solution solutions */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sample Solution</h4>
                  <div className="p-4 rounded-xl bg-[#FAF7F5] border border-slate-200/50 text-xs leading-relaxed italic font-normal text-slate-600">
                    {evaluation.model_summary_example || passage.modelSummary}
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setEvaluation(null);
                      setSummaryText('');
                      setTimeLeft(600);
                      if (isTimerActive) setTimerRunning(true);
                    }}
                    className="flex-1 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Rewrite
                  </button>
                  <button
                    onClick={() => loadPassage(difficulty)}
                    className="flex-1 py-2 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs cursor-pointer"
                  >
                    Next Passage
                  </button>
                </div>

              </div>
            )}
          </div>
          
        </div>
      ) : null}
    </div>
  );
}
