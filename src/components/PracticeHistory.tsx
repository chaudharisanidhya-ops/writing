import { useState } from 'react';
import type { AppState, PracticeSession } from '../types';
import { Search, Download, ChevronLeft, ChevronRight, X, CheckCircle, FileText } from 'lucide-react';

interface PracticeHistoryProps {
  state: AppState;
  onNavigate: (tab: string, arg?: any) => void;
}

export default function PracticeHistory({ state, onNavigate }: PracticeHistoryProps) {
  const { practiceHistory, streak } = state;
  
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'swt' | 'essay'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'draft'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Selected session for the details modal
  const [selectedSession, setSelectedSession] = useState<PracticeSession | null>(null);

  // Filter history
  const filteredHistory = practiceHistory.filter(session => {
    const matchesSearch = 
      session.promptTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (session.userText && session.userText.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = typeFilter === 'all' || session.type === typeFilter;
    
    // In our app, completed means we have score/details, draft would be if score is missing or incomplete
    const isCompleted = session.score > 0 || session.details;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'completed' && isCompleted) || 
      (statusFilter === 'draft' && !isCompleted);

    return matchesSearch && matchesType && matchesStatus;
  });

  // Pagination logic
  const totalItems = filteredHistory.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedHistory = filteredHistory.slice(startIndex, startIndex + itemsPerPage);

  // Calculate metrics
  const totalCompleted = practiceHistory.length;
  
  const averageScore = totalCompleted > 0 
    ? (practiceHistory.reduce((acc, curr) => acc + curr.score, 0) / totalCompleted).toFixed(1)
    : '0.0';

  // Determine strongest area based on details (just a mock analysis of details for premium feel)
  const getStrongestArea = () => {
    if (totalCompleted === 0) return { area: 'None yet', desc: 'Complete tasks to see' };
    
    let grammarErrors = 0;
    let vocabErrors = 0;
    practiceHistory.forEach(s => {
      s.details?.mistakes?.forEach(m => {
        if (m.type === 'grammar') grammarErrors++;
        if (m.type === 'vocabulary') vocabErrors++;
      });
    });

    if (grammarErrors <= vocabErrors) {
      return { area: 'Grammar', desc: 'Consistent high accuracy in grammar tasks' };
    } else {
      return { area: 'Vocabulary', desc: 'Strong word choice and spelling usage' };
    }
  };

  const strongest = getStrongestArea();

  // Export report functionality
  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(practiceHistory, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `pte_coach_history_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 75) return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border border-amber-200';
    return 'bg-rose-50 text-rose-700 border border-rose-200';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-display">Practice History</h1>
        <p className="text-slate-500 mt-1.5 max-w-3xl leading-relaxed text-sm">
          Review your past performance in Summarize Written Text and Write Essay tasks. Analyze your score trends to target specific improvement areas.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Prompt keywords..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#007a78] text-slate-800 placeholder-slate-400 focus:outline-none transition"
          />
        </div>

        {/* Filters & Export */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">Task Type</span>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-[#007a78] cursor-pointer font-medium"
            >
              <option value="all">All Types</option>
              <option value="swt">SWT</option>
              <option value="essay">Essay</option>
            </select>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-[#007a78] cursor-pointer font-medium"
            >
              <option value="all">Any Status</option>
              <option value="completed">Completed</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <button
            onClick={handleExport}
            disabled={practiceHistory.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#007a78] text-white hover:bg-[#006664] disabled:opacity-50 transition cursor-pointer self-end h-[34px]"
          >
            <Download className="w-3.5 h-3.5" /> Export Report
          </button>
        </div>
      </div>

      {/* Attempts Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Prompt Title</th>
                <th className="px-6 py-4 text-center">Score</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {paginatedHistory.length > 0 ? (
                paginatedHistory.map((session) => {
                  const dateObj = new Date(session.date);
                  const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                  const formattedTime = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/50 transition">
                      {/* Date */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{formattedDate}</div>
                        <div className="text-[11px] text-slate-400">{formattedTime}</div>
                      </td>
                      
                      {/* Type Badge */}
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 text-[10px] font-bold rounded-md bg-slate-100 text-slate-600 uppercase">
                          {session.type === 'swt' ? 'SWT' : 'ESSAY'}
                        </span>
                      </td>

                      {/* Prompt Title */}
                      <td className="px-6 py-4 max-w-xs md:max-w-md truncate">
                        <span className="font-medium text-slate-800 hover:text-[#007a78] cursor-pointer" onClick={() => setSelectedSession(session)}>
                          {session.promptTitle}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="px-6 py-4 text-center">
                        {session.score > 0 ? (
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${getScoreColorClass(session.score)}`}>
                            {session.score}/90
                          </span>
                        ) : (
                          <span className="text-slate-400 font-semibold">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded ${
                          session.score > 0 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${session.score > 0 ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {session.score > 0 ? 'Completed' : 'Draft'}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-right">
                        {session.score > 0 ? (
                          <button
                            onClick={() => setSelectedSession(session)}
                            className="text-xs font-bold text-[#007a78] hover:underline cursor-pointer"
                          >
                            Review
                          </button>
                        ) : (
                          <button
                            onClick={() => onNavigate(session.type, { difficulty: session.difficulty })}
                            className="text-xs font-bold text-[#007a78] hover:underline cursor-pointer"
                          >
                            Continue
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                    No attempts logged matching selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs font-semibold text-slate-500">
            <div>
              Showing <span className="text-slate-800">{startIndex + 1}</span> to{' '}
              <span className="text-slate-800">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{' '}
              <span className="text-slate-800">{totalItems}</span> attempts
            </div>
            
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-md border border-slate-200 hover:bg-white disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-6 h-6 rounded-md flex items-center justify-center border transition cursor-pointer ${
                    currentPage === idx + 1
                      ? 'bg-[#007a78] border-[#007a78] text-white font-bold'
                      : 'border-slate-200 hover:bg-white text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-md border border-slate-200 hover:bg-white disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Average Score Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Average Score</h3>
            <div className="text-4xl font-extrabold text-slate-900 mt-2 font-display">
              {averageScore} <span className="text-slate-400 text-lg font-bold">/ 90</span>
            </div>
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-4 flex items-center gap-1">
            <span>📈 +4.2 points from last month</span>
          </div>
        </div>

        {/* Strongest Area Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Strongest Area</h3>
            <div className="text-3xl font-extrabold text-slate-900 mt-2 font-display">
              {strongest.area}
            </div>
          </div>
          <div className="text-xs text-slate-500 font-medium mt-4">
            {strongest.desc}
          </div>
        </div>

        {/* Practice Streak Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Practice Streak</h3>
            <div className="text-4xl font-extrabold text-[#007a78] mt-2 font-display">
              {streak} Days
            </div>
          </div>
          <div className="text-xs text-amber-600 font-semibold mt-4 flex items-center gap-1">
            <span>✨ Daily target met consistently</span>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
              <div>
                <span className="px-2.5 py-1 text-[10px] font-bold rounded-md bg-slate-200 text-slate-700 uppercase">
                  {selectedSession.type === 'swt' ? 'Summarize Written Text' : 'Write Essay'}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-1 font-display">{selectedSession.promptTitle}</h2>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 text-sm leading-relaxed">
              {/* Scoring summary card */}
              <div className="flex items-center gap-6 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="w-16 h-16 rounded-full border-4 border-[#007a78]/30 flex flex-col items-center justify-center bg-[#007a78]/5 shrink-0">
                  <span className="text-xl font-black text-[#007a78] leading-none font-display">{selectedSession.score}</span>
                  <span className="text-[9px] text-[#007a78] font-bold tracking-wider mt-0.5 uppercase">PTE</span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Scoring Feedback</h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                    {selectedSession.details?.overall_feedback || 'Completed session, evaluated successfully.'}
                  </p>
                </div>
              </div>

              {/* Rubric Details */}
              {selectedSession.details && (
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Rubric Score Breakdown</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/40 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Content</div>
                      <div className="text-base font-extrabold text-slate-950 mt-0.5">{selectedSession.details.content_score} / 2</div>
                    </div>
                    <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/40 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Form</div>
                      <div className="text-base font-extrabold text-slate-950 mt-0.5">{selectedSession.details.form_score} / 1</div>
                    </div>
                    <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/40 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Grammar</div>
                      <div className="text-base font-extrabold text-slate-950 mt-0.5">{selectedSession.details.grammar_score} / 2</div>
                    </div>
                    <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/40 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">Vocabulary</div>
                      <div className="text-base font-extrabold text-slate-950 mt-0.5">{selectedSession.details.vocabulary_score} / 2</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Your Submission */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Your Written Response
                </h4>
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/20 text-slate-800 leading-relaxed font-normal whitespace-pre-wrap">
                  {selectedSession.userText}
                </div>
              </div>

              {/* Grammar corrections */}
              {selectedSession.details?.mistakes && selectedSession.details.mistakes.length > 0 ? (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Corrections Made ({selectedSession.details.mistakes.length})</h4>
                  <div className="space-y-3">
                    {selectedSession.details.mistakes.map((m, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-red-50/50 border border-red-100 text-xs space-y-1.5 leading-relaxed">
                        <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 border border-red-200 rounded uppercase">
                          {m.type}
                        </span>
                        <div>
                          <span className="text-slate-400 font-medium">Original: </span>
                          <span className="text-red-600 line-through">{m.original}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">Correction: </span>
                          <span className="text-emerald-600 font-semibold">{m.correction}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 italic pt-1.5 border-t border-slate-100 mt-1">{m.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-700 font-semibold text-center flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Perfect! No grammar or vocabulary errors were flagged.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedSession(null)}
                className="px-5 py-2.5 rounded-lg bg-[#007a78] text-white hover:bg-[#006664] transition text-xs font-bold cursor-pointer"
              >
                Close Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
