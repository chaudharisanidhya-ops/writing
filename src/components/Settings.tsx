import { useState } from 'react';
import type { AppState } from '../types';
import { Key, Settings as SettingsIcon, AlertCircle, CheckCircle2, Download, Trash2, ArrowLeft } from 'lucide-react';

interface SettingsProps {
  state: AppState;
  onUpdateConfig: (config: { apiKey?: string; apiMode?: 'live' | 'mock'; guidedDay?: number }) => void;
  onResetState: () => void;
  onNavigateHome: () => void;
}

export default function Settings({ state, onUpdateConfig, onResetState, onNavigateHome }: SettingsProps) {
  const [apiKeyInput, setApiKeyInput] = useState(state.apiKey);
  const [isSaved, setIsSaved] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSaveApiKey = () => {
    onUpdateConfig({ apiKey: apiKeyInput });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleTestConnection = async () => {
    if (!apiKeyInput.trim()) {
      setTestResult({ success: false, message: 'Please enter an API Key first.' });
      return;
    }
    
    setTestingConnection(true);
    setTestResult(null);

    try {
      if (state.apiMode === 'mock') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setTestResult({ success: true, message: 'Mock Connection Successful! (App is in Mock Mode)' });
      } else {
        const response = await fetch('/api/anthropic/v1/messages', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-api-key': apiKeyInput,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 10,
            messages: [{ role: 'user', content: 'Respond with the word OK.' }]
          })
        });

        if (response.ok) {
          setTestResult({ success: true, message: 'API connection successfully established with Anthropic Claude!' });
        } else {
          const errorText = await response.text();
          setTestResult({ success: false, message: `API rejected key: ${response.status} ${errorText}` });
        }
      }
    } catch (e: any) {
      setTestResult({ success: false, message: `Network request failed: ${e.message}` });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `pte_coach_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateHome}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-display">System Configuration</h1>
            <p className="text-xs text-slate-500">Configure your API credentials, scoring engine parameters, and practice backups.</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* API Engine Selection */}
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-850 flex items-center gap-2 font-display">
            <SettingsIcon className="w-5 h-5 text-[#007a78]" /> Evaluator Engine Mode
          </h2>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => onUpdateConfig({ apiMode: 'mock' })}
              className={`p-4 rounded-xl border text-left space-y-1 transition cursor-pointer ${
                state.apiMode === 'mock' 
                  ? 'border-[#007a78] bg-[#007a78]/5 text-[#007a78]' 
                  : 'border-slate-200 bg-white text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider">Local Mock Engine</div>
              <p className="text-[10px] text-slate-500 leading-normal font-normal mt-1">Offline compatible. Generates randomized mock reports, sentence tests, and content banks locally without incurring API tokens.</p>
            </button>

            <button
              onClick={() => onUpdateConfig({ apiMode: 'live' })}
              className={`p-4 rounded-xl border text-left space-y-1 transition cursor-pointer ${
                state.apiMode === 'live' 
                  ? 'border-[#007a78] bg-[#007a78]/5 text-[#007a78]' 
                  : 'border-slate-200 bg-white text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider">Live Claude AI</div>
              <p className="text-[10px] text-slate-500 leading-normal font-normal mt-1">Requires Anthropic API Key. Scores summaries and essays against official PTE rubrics using Claude 3.5 Sonnet.</p>
            </button>
          </div>
        </div>

        {/* API Key Panel */}
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-850 flex items-center gap-2 font-display">
            <Key className="w-5 h-5 text-[#007a78]" /> Anthropic Claude Credentials
          </h2>
          
          <p className="text-xs text-slate-500 leading-normal font-normal">
            For Live Mode, paste your Anthropic API key here. The key is stored <strong>locally in your browser</strong> (`localStorage`) and is only sent to the local proxy server to request AI scoring.
          </p>

          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="sk-ant-..."
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="flex-1 px-4 py-2 text-xs rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#007a78] text-slate-800 placeholder-slate-400 focus:outline-none transition"
              />
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 bg-[#007a78] hover:bg-[#006664] text-white text-xs font-bold rounded-lg transition cursor-pointer"
              >
                {isSaved ? 'Saved!' : 'Save Key'}
              </button>
            </div>
          </div>

          {/* Test connection row */}
          <div className="pt-2 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <button
              onClick={handleTestConnection}
              disabled={testingConnection}
              className="text-xs px-4 py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 transition font-semibold cursor-pointer disabled:opacity-50"
            >
              {testingConnection ? 'Testing Gateway...' : 'Test Gateway Connection'}
            </button>

            {testResult && (
              <div className={`text-xs flex items-center gap-1.5 font-semibold ${testResult.success ? 'text-emerald-600' : 'text-rose-600'}`}>
                {testResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Guided day override */}
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-850 flex items-center gap-2 font-display">
            <SettingsIcon className="w-5 h-5 text-[#007a78]" /> Adjust Daily Course Timeline
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-500 flex-1 leading-normal font-normal">
              Change your active course day in the 30-day prep schedule. This will adjust the daily recommended SWT and Essay difficulties.
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-semibold">Day:</span>
              <input
                type="number"
                min="1"
                max="30"
                value={state.guidedDay}
                onChange={(e) => onUpdateConfig({ guidedDay: parseInt(e.target.value) || 1 })}
                className="w-16 px-2.5 py-1.5 text-center text-xs rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#007a78]"
              />
            </div>
          </div>
        </div>

        {/* Data Management Export / Reset */}
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-rose-600 flex items-center gap-2 font-display">
            <Trash2 className="w-5 h-5" /> Data Backup & Factory Reset
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
            <div className="text-xs text-slate-500 leading-normal max-w-sm font-normal">
              Export your entire practice history, logged mistakes, and active streaks to a local backup file, or erase all data to restart the 30-day prep program.
            </div>
            
            <div className="flex gap-2 self-start sm:self-center">
              <button
                onClick={handleExportData}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-600 hover:bg-slate-100 transition font-semibold rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Data
              </button>
              
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to permanently delete all practice sessions, mistake logs, and reset your active streak? This action is irreversible.')) {
                    onResetState();
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition font-semibold rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Factory Reset
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
