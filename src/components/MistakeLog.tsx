import { useState } from 'react';
import type { AppState, Mistake } from '../types';
import { Search, RefreshCw, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

interface MistakeLogProps {
  state: AppState;
  onNavigateHome: () => void;
}

export default function MistakeLog({ state, onNavigateHome }: MistakeLogProps) {
  // Aggregate mistakes from practice history
  const allMistakes: Mistake[] = [];
  state.practiceHistory.forEach(session => {
    session.details.mistakes.forEach((m, idx) => {
      allMistakes.push({
        id: `${session.id}-m-${idx}`,
        type: m.type as any,
        original: m.original,
        correction: m.correction,
        explanation: m.explanation,
        source: session.type,
        date: session.date
      });
    });
  });

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  
  // Practice Fix State
  const [activePracticeMistake, setActivePracticeMistake] = useState<Mistake | null>(null);
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceChecked, setPracticeChecked] = useState(false);
  const [isPracticeCorrect, setIsPracticeCorrect] = useState(false);

  // Filter mistakes list
  const filteredMistakes = allMistakes.filter(m => {
    const matchesSearch = 
      m.original.toLowerCase().includes(search.toLowerCase()) ||
      m.correction.toLowerCase().includes(search.toLowerCase()) ||
      m.explanation.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = typeFilter === 'all' || m.type === typeFilter;
    const matchesSource = sourceFilter === 'all' || m.source === sourceFilter;

    return matchesSearch && matchesType && matchesSource;
  });

  // Pull a random mistake for practice rewriting
  const handleStartPractice = () => {
    if (allMistakes.length === 0) return;
    const randIdx = Math.floor(Math.random() * allMistakes.length);
    setActivePracticeMistake(allMistakes[randIdx]);
    setPracticeInput('');
    setPracticeChecked(false);
    setIsPracticeCorrect(false);
  };

  const handleCheckPractice = () => {
    if (!activePracticeMistake) return;
    const cleanedInput = practiceInput.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
    const cleanedCorrection = activePracticeMistake.correction.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
    
    const isMatch = cleanedInput === cleanedCorrection;
    setIsPracticeCorrect(isMatch);
    setPracticeChecked(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-brand-border">
        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateHome}
            className="p-2 rounded-lg border border-brand-border text-gray-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white font-display">Mistake Analyzer Log</h1>
            <p className="text-xs text-gray-400">Review all grammatical and structural corrections made across your training sessions.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main List Section */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Controls bar */}
          <div className="p-4 rounded-xl bg-brand-card border border-brand-border flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search mistakes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-lg bg-brand-dark/40 border border-brand-border focus:border-brand-cyan/60 text-white placeholder-gray-500 focus:outline-none transition"
              />
            </div>

            {/* Filter group */}
            <div className="flex gap-2 w-full md:w-auto justify-end">
              {/* Type filter */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg bg-brand-dark/40 border border-brand-border text-gray-300 focus:outline-none cursor-pointer"
              >
                <option value="all">All Error Types</option>
                <option value="grammar">Grammar</option>
                <option value="vocabulary">Vocabulary</option>
                <option value="spelling">Spelling</option>
                <option value="form">Form</option>
                <option value="structure">Structure</option>
                <option value="content">Content</option>
              </select>

              {/* Source filter */}
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg bg-brand-dark/40 border border-brand-border text-gray-300 focus:outline-none cursor-pointer"
              >
                <option value="all">All Modules</option>
                <option value="swt">SWT</option>
                <option value="essay">Essay</option>
              </select>
            </div>
          </div>

          {/* Table / List of items */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {filteredMistakes.length > 0 ? (
              filteredMistakes.map((m) => (
                <div key={m.id} className="p-4 rounded-xl bg-brand-card border border-brand-border hover:border-brand-cyan/15 transition space-y-2 relative group">
                  <div className="flex justify-between items-center text-[10px]">
                    <div className="flex gap-2">
                      <span className="bg-white/5 border border-brand-border text-gray-300 px-2 py-0.5 rounded uppercase font-semibold">
                        {m.source}
                      </span>
                      <span className="bg-brand-violet-muted/20 border border-brand-violet/30 text-brand-violet px-2 py-0.5 rounded uppercase font-semibold">
                        {m.type}
                      </span>
                    </div>
                    <span className="text-gray-500 font-semibold">
                      {new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="text-xs space-y-1.5 leading-relaxed pt-1.5">
                    <div>
                      <span className="text-gray-400 font-medium">Flagged Phrase: </span>
                      <span className="text-rose-400 line-through">{m.original || '[empty]'}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-medium">Suggested Fix: </span>
                      <span className="text-emerald-400 font-semibold">{m.correction}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 italic pt-1.5 border-t border-white/5">{m.explanation}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-sm text-gray-500 border border-dashed border-brand-border rounded-2xl bg-brand-card">
                No mistakes found matching selected criteria.
              </div>
            )}
          </div>

        </div>

        {/* Right side: Interactive Practice rewriting widget */}
        <div className="p-6 rounded-2xl glass border-brand-border space-y-4 flex flex-col">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Daily Error Fix Exercises</h2>
            <p className="text-xs text-gray-400 mt-1 leading-normal">
              Test your learning by rewriting corrected versions of your past mistakes.
            </p>
          </div>

          {allMistakes.length > 0 ? (
            !activePracticeMistake ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center border border-dashed border-brand-border rounded-xl space-y-4">
                <p className="text-xs text-gray-400 max-w-[200px]">You have {allMistakes.length} errors logged. Practice fixing them now.</p>
                <button
                  onClick={handleStartPractice}
                  className="px-4 py-2 bg-brand-cyan text-brand-dark text-xs font-bold rounded-lg hover:bg-brand-cyan/80 transition cursor-pointer"
                >
                  Draw Practice Card
                </button>
              </div>
            ) : (
              <div className="space-y-4 bg-brand-dark/40 p-4 border border-brand-border rounded-xl animate-scale-up">
                
                {/* Practice prompt */}
                <div className="space-y-1">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-brand-violet">Incorrect sentence:</div>
                  <div className="text-xs text-rose-300 italic line-through leading-relaxed bg-rose-950/15 p-3 rounded-lg border border-rose-500/10">
                    "{activePracticeMistake.original}"
                  </div>
                </div>

                {/* Input text */}
                <div className="space-y-2">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Your corrected rewrite:</div>
                  <textarea
                    value={practiceInput}
                    onChange={(e) => setPracticeInput(e.target.value)}
                    disabled={practiceChecked}
                    placeholder="Type the corrected sentence..."
                    className="w-full h-24 p-3 text-xs rounded-lg bg-brand-dark/60 border border-brand-border focus:border-brand-cyan/60 text-white placeholder-gray-600 focus:outline-none resize-none font-normal"
                  />
                </div>

                {/* Check Output */}
                {practiceChecked && (
                  <div className="p-3.5 rounded-lg text-xs space-y-2 animate-scale-up bg-white/5 border border-brand-border leading-relaxed">
                    <div className="flex items-center gap-1.5 font-bold">
                      {isPracticeCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-400">Match Confirmed!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-400" />
                          <span className="text-rose-400">Review Difference:</span>
                        </>
                      )}
                    </div>
                    
                    <div className="space-y-1 text-[11px]">
                      <div>
                        <span className="text-gray-400">Your fix: </span>
                        <span className={isPracticeCorrect ? 'text-emerald-400 font-semibold' : 'text-gray-300'}>
                          "{practiceInput}"
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Expected: </span>
                        <span className="text-emerald-400 font-semibold">
                          "{activePracticeMistake.correction}"
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 italic pt-1 border-t border-white/5 mt-1.5">
                        {activePracticeMistake.explanation}
                      </p>
                    </div>
                  </div>
                )}

                {/* Button controls */}
                <div className="flex gap-2">
                  {!practiceChecked ? (
                    <button
                      onClick={handleCheckPractice}
                      disabled={!practiceInput.trim()}
                      className="flex-1 py-2 bg-brand-cyan text-brand-dark text-xs font-bold rounded-lg hover:bg-brand-cyan/80 transition disabled:opacity-50 cursor-pointer text-center"
                    >
                      Verify Correction
                    </button>
                  ) : (
                    <button
                      onClick={handleStartPractice}
                      className="flex-1 py-2 bg-brand-violet text-white text-xs font-bold rounded-lg hover:bg-brand-violet/85 transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Next Exercise
                    </button>
                  )}
                  <button
                    onClick={() => setActivePracticeMistake(null)}
                    className="px-3 py-2 border border-brand-border rounded-lg text-xs text-gray-400 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

              </div>
            )
          ) : (
            <div className="flex-1 text-center py-12 text-xs text-gray-500 border border-dashed border-brand-border rounded-xl">
              No logged errors found. Once you complete exercises with grammar mistakes, they will populate here!
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
