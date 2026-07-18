import { useState, useEffect, useRef } from 'react';
import type { Difficulty, ScoringResult, AppState } from '../types';
import { generateEssay, evaluateEssay } from '../services/aiService';
import { Clock, RefreshCw, ArrowLeft, Check } from 'lucide-react';

interface EssayPracticeProps {
  state: AppState;
  onSaveSession: (type: 'essay', promptTitle: string, promptText: string, difficulty: Difficulty, score: number, details: ScoringResult, userText: string) => void;
  onNavigateHome: () => void;
  initialDifficulty?: Difficulty;
}

export default function EssayPractice({ state, onSaveSession, onNavigateHome, initialDifficulty }: EssayPracticeProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty || 'hard');
  const [topic, setTopic] = useState<{ title: string; prompt: string; difficulty: Difficulty; theme: string; id: string; type: any; guidingPoints: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [essayText, setEssayText] = useState('');
  const [isTimerActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds
  const [timerRunning, setTimerRunning] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [evaluation, setEvaluation] = useState<ScoringResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  // Load essay topic
  const loadTopic = async (selectedDifficulty: Difficulty) => {
    setLoading(true);
    setApiError(null);
    setEvaluation(null);
    setEssayText('');
    setTimeLeft(1200);
    setTimerRunning(false);

    try {
      const data = await generateEssay(state.apiKey, state.usedContentLog, selectedDifficulty, state.apiMode);
      setTopic(data);
      if (isTimerActive) {
        setTimerRunning(true);
      }
    } catch (error: any) {
      setApiError('Failed to fetch essay topic: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadTopic(difficulty);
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

  const wordCount = getWordCount(essayText);

  // Submissions
  const handleSubmit = async () => {
    if (!topic || !essayText.trim() || scoring) return;

    setScoring(true);
    setApiError(null);
    setTimerRunning(false);

    try {
      const result = await evaluateEssay(state.apiKey, topic.prompt, topic.type, essayText, state.apiMode);
      setEvaluation(result);
      onSaveSession('essay', topic.title, topic.prompt, difficulty, result.overall_score, result, essayText);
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
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isWordCountOptimal = wordCount >= 200 && wordCount <= 300;

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      
      {/* Breadcrumb Header Row */}
      <div className="space-y-2">
        <button 
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-700 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Practice
        </button>
        
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 font-display">Write Essay</h1>
            {topic && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#007a78]/8 text-[#007a78] border border-[#007a78]/15 uppercase tracking-wide">
                {topic.type}
              </span>
            )}
          </div>

          {/* Difficulty selector (underlined text links) */}
          <div className="flex items-center gap-4">
            {(['easy', 'medium', 'hard'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => {
                  setDifficulty(diff);
                  loadTopic(diff);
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
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {apiError}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-[#007a78] rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Generating unique essay topic and guidelines...</p>
        </div>
      ) : topic ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Guiding points and prompt (taking up 5 cols) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Topic: {topic.theme}
                </div>
                
                <h2 className="text-xl font-bold text-slate-900 leading-snug font-display">
                  {topic.title}
                </h2>
                
                {/* Guiding bullets with circular bullet outlines */}
                {topic.guidingPoints && topic.guidingPoints.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">Guiding Points to Consider</div>
                    <ul className="space-y-3">
                      {topic.guidingPoints.map((point, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-2.5 leading-normal">
                          <span className="w-3.5 h-3.5 border border-[#007a78] rounded-full shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <p className="text-xs text-slate-400 italic font-normal leading-relaxed border-t border-slate-100 pt-4">
                  "{topic.prompt}"
                </p>
              </div>
            </div>

            {/* Right Column: Textarea & Controls (taking up 7 cols) */}
            <div className="lg:col-span-7 flex flex-col space-y-5">
              {!evaluation ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
                  {/* Timer widget */}
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-500 font-bold text-xs uppercase tracking-wider">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>Time Remaining</span>
                    </div>
                    <span className="text-lg font-bold text-[#007a78] font-mono">
                      {formatTime(timeLeft)}
                    </span>
                  </div>

                  <textarea
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    disabled={scoring}
                    placeholder="Type your essay here..."
                    className="w-full h-80 p-4 rounded-lg border border-slate-200 focus:border-[#007a78] text-sm text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-normal leading-relaxed transition"
                  />

                  {/* Word count counter */}
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className={isWordCountOptimal ? 'text-emerald-600' : 'text-slate-400'}>
                      Word Count: <strong className={`font-bold ${isWordCountOptimal ? 'text-emerald-700' : 'text-slate-700'}`}>{wordCount} / 200-300</strong>
                    </span>
                  </div>

                  {/* Action buttons row */}
                  <div className="flex justify-between gap-4 pt-2">
                    <button
                      onClick={() => loadTopic(difficulty)}
                      disabled={scoring}
                      className="flex items-center gap-1 px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-600 transition font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Skip Topic
                    </button>
                    
                    <button
                      onClick={handleSubmit}
                      disabled={scoring || !essayText.trim()}
                      className="flex-1 flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold disabled:opacity-50 cursor-pointer text-sm shadow-sm"
                    >
                      {scoring ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          AI Evaluator Scoring...
                        </>
                      ) : (
                        <>
                          Submit Essay
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* Results report */
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 animate-scale-up">
                  
                  {/* Results banner */}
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

                  {/* Rubric scores */}
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Rubric Breakdown</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Content</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.content_score} / 3</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Form</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.form_score} / 2</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Structure</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.structure_score ?? 2} / 2</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Grammar</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.grammar_score} / 2</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Vocab</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.vocabulary_score} / 2</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-100 text-center">
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Spelling</div>
                        <div className="text-sm font-extrabold text-slate-800 mt-0.5">{evaluation.spelling_score ?? 2} / 2</div>
                      </div>
                    </div>
                  </div>

                  {/* Corrections */}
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

                  {/* Solutions action */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        setEvaluation(null);
                        setEssayText('');
                        setTimeLeft(1200);
                        if (isTimerActive) setTimerRunning(true);
                      }}
                      className="flex-1 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      Rewrite
                    </button>
                    <button
                      onClick={() => loadTopic(difficulty)}
                      className="flex-1 py-2 rounded-lg bg-[#007a78] hover:bg-[#006664] text-white transition font-bold text-xs cursor-pointer"
                    >
                      Next Topic
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>

          {/* Bottom Card: Key Rules Checklist (matching screenshot 3) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs uppercase font-bold text-slate-800 tracking-wider font-display">Key Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>200-300 word limit</span>
              </div>
              
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>20 minutes duration</span>
              </div>
              
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>Academic tone only</span>
              </div>
              
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>Correct punctuation</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
