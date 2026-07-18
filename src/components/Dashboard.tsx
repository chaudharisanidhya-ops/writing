import type { AppState } from '../types';
import { Check, ArrowRight, AlertTriangle } from 'lucide-react';
import { errorTaxonomy } from '../data/errorTaxonomy';

interface DashboardProps {
  state: AppState;
  onNavigate: (tab: string, arg?: any) => void;
}

export default function Dashboard({ state, onNavigate }: DashboardProps) {
  const { practiceHistory, streak } = state;

  // Calculate today's status
  const todayStr = new Date().toISOString().split('T')[0];
  const doneToday = practiceHistory.filter(h => h.date.split('T')[0] === todayStr);
  const doneTodaySWT = doneToday.filter(h => h.type === 'swt').length;
  const doneTodayEssay = doneToday.filter(h => h.type === 'essay').length;
  const doneTodayVocab = doneToday.filter(h => h.type === 'vocab_sentences').length;
  const doneTodayTrans = doneToday.filter(h => h.type === 'transformation').length;
  const doneTodayError = doneToday.filter(h => h.type === 'error_correction').length;
  const doneTodayQuest = doneToday.filter(h => h.type === 'question_formation').length;

  const routineItems = [
    { id: 'vocab_sentences', label: 'Daily Vocabulary Sentences', completed: doneTodayVocab > 0, onClick: () => onNavigate('grammar', { tab: 'drills', activity: 'vocab_sentences' }) },
    { id: 'transformation', label: 'Sentence Transformation Drill', completed: doneTodayTrans > 0, onClick: () => onNavigate('grammar', { tab: 'drills', activity: 'transformation' }) },
    { id: 'error_correction', label: 'Error Correction Practice', completed: doneTodayError > 0, onClick: () => onNavigate('grammar', { tab: 'drills', activity: 'error_correction' }) },
    { id: 'question_formation', label: 'Question Formation Drill', completed: doneTodayQuest > 0, onClick: () => onNavigate('grammar', { tab: 'drills', activity: 'question_formation' }) },
    { id: 'swt', label: 'Summarize Written Text (SWT)', completed: doneTodaySWT > 0, onClick: () => onNavigate('swt') },
    { id: 'essay', label: 'Write Essay', completed: doneTodayEssay > 0, onClick: () => onNavigate('essay') }
  ];

  const completedCount = routineItems.filter(item => item.completed).length;
  const targetTotal = routineItems.length;

  // Aggregate mistakes for home preview
  const allMistakes: any[] = [];
  practiceHistory.forEach(session => {
    session.details.mistakes?.forEach(m => {
      allMistakes.push(m);
    });
  });

  const getTopMistake = () => {
    const counts: Record<string, number> = {};
    allMistakes.forEach(m => {
      const catId = m.error_category || 'other';
      counts[catId] = (counts[catId] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0 && sorted[0][0] !== 'other') {
      return errorTaxonomy[sorted[0][0]]?.title || sorted[0][0];
    }
    return null;
  };

  const topMistake = getTopMistake();

  // SVG Line Chart Weekly Data (matching screenshot's curve shape)
  // Mon, Tue, Wed, Thu, Fri, Sat, Sun
  const renderScoreChart = () => {
    const width = 800;
    const height = 220;
    const paddingLeft = 40;
    const paddingRight = 40;
    const paddingTop = 20;
    const paddingBottom = 40;
    
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    const chartPoints = [
      { day: 'Mon', val: 0.15 },
      { day: 'Tue', val: 0.35 },
      { day: 'Wed', val: 0.25 },
      { day: 'Thu', val: 0.52 },
      { day: 'Fri', val: 0.45 },
      { day: 'Sat', val: 0.62 },
      { day: 'Sun', val: 0.70 }
    ];

    const pointsString = chartPoints.map((pt, i) => {
      const x = paddingLeft + (i / (chartPoints.length - 1)) * chartWidth;
      const y = paddingTop + chartHeight - (pt.val * chartHeight);
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full text-slate-400 font-medium">
        <line 
          x1={paddingLeft} 
          y1={height - paddingBottom} 
          x2={width - paddingRight} 
          y2={height - paddingBottom} 
          stroke="#e2e8f0" 
          strokeWidth="1.5" 
        />
        <polyline
          fill="none"
          stroke="#007a78"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pointsString}
        />
        {chartPoints.map((pt, i) => {
          const x = paddingLeft + (i / (chartPoints.length - 1)) * chartWidth;
          const y = paddingTop + chartHeight - (pt.val * chartHeight);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              fill="#007a78"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          );
        })}
        {chartPoints.map((pt, i) => {
          const x = paddingLeft + (i / (chartPoints.length - 1)) * chartWidth;
          return (
            <text
              key={i}
              x={x}
              y={height - 15}
              textAnchor="middle"
              className="text-[11px] fill-slate-400 font-semibold"
            >
              {pt.day}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Heading */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Good morning, Alex
        </h1>
      </div>

      {/* Routine & Key Metrics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        
        {/* Today's Routine Card */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-4 font-display">Today's Routine</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {routineItems.map((item) => (
                <div 
                  key={item.id}
                  onClick={item.onClick}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                    item.completed 
                      ? 'bg-slate-50 border-slate-200 hover:bg-slate-100/50' 
                      : 'bg-white border-slate-200 hover:border-[#007a78]/30 hover:bg-slate-50/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center text-white transition shrink-0 ${
                      item.completed ? 'bg-[#007a78] border-[#007a78]' : 'border-slate-300'
                    }`}>
                      {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span className="text-xs font-semibold text-slate-700 truncate">{item.label}</span>
                  </div>
                  <span className={`text-[9px] font-bold shrink-0 ${
                    item.completed ? 'text-[#007a78]' : 'text-slate-400'
                  }`}>
                    {item.completed ? 'DONE' : 'PENDING'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Key Metrics Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-center space-y-6">
          <div>
            <h2 className="text-xs uppercase font-bold text-slate-400 tracking-wider font-display">Key Metrics</h2>
            
            <div className="mt-4 flex items-baseline gap-2">
              <div className="text-5xl font-black text-[#007a78] tracking-tight font-display">
                {streak}
              </div>
              <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                days streak
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="text-4xl font-extrabold text-slate-800 tracking-tight font-display">
              {completedCount} / {targetTotal}
            </div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1">
              Today's Targets Completed
            </div>
          </div>
        </div>

      </div>

      {/* Mistakes Preview Banner */}
      {allMistakes.length > 0 && (
        <div 
          onClick={() => onNavigate('grammar', { tab: 'dashboard' })}
          className="bg-amber-50/50 hover:bg-amber-50 border border-amber-200/60 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer transition group"
        >
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 font-display">Personal Grammar Analyzer</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                You have logged **{allMistakes.length}** errors. {topMistake ? `Your top weak area is **${topMistake}**.` : ''} Check the dashboard for personalized practice.
              </p>
            </div>
          </div>
          
          <span className="text-xs font-bold text-amber-700 flex items-center gap-1 shrink-0 group-hover:translate-x-1 transition duration-300">
            Open Mistakes Log <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      )}

      {/* Score progress section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 font-display">Up 8 points this week</h2>
          <span className="text-xs font-bold text-[#007a78] flex items-center gap-1 cursor-pointer" onClick={() => onNavigate('history')}>
            View Practice History <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
        
        {/* Render Graph */}
        <div className="h-44 w-full flex items-center justify-center">
          {renderScoreChart()}
        </div>

        {/* Summary Numbers */}
        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100 max-w-sm">
          <div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight font-display">78</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">
              Weekly Average
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-950 tracking-tight font-display">-12</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">
              Goal Delta
            </div>
          </div>
        </div>
      </div>

      {/* Teal Practice Banner Card */}
      <div 
        onClick={() => onNavigate('swt')}
        className="w-full bg-[#007a78] hover:bg-[#006664] transition rounded-xl p-8 text-white shadow-md flex items-center justify-between cursor-pointer group"
      >
        <h2 className="text-2xl font-bold font-display tracking-tight">
          Ready for an Academic Summary or Essay?
        </h2>
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-105 transition shrink-0">
          <ArrowRight className="w-5 h-5 text-white" />
        </div>
      </div>

    </div>
  );
}
