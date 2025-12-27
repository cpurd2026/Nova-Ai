
import React, { useState, useRef } from 'react';
import { UsageStats } from '../types';
import { geminiService } from '../services/gemini';

export const CreationHub: React.FC<{ usage: UsageStats, onUpdateUsage: (u: any) => void, onGoPremium: () => void }> = ({ usage, onUpdateUsage, onGoPremium }) => {
  const [mode, setMode] = useState<'GENERATE' | 'EDIT' | 'ANIMATE' | 'INSIGHTS'>('GENERATE');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [insights, setInsights] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fix: Check for mandatory API key selection for Veo models as per guidelines
  const checkApiKey = async () => {
    if (window.aistudio) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await window.aistudio.openSelectKey();
        return true; // Assume success after opening dialog per race condition instructions
      }
    }
    return true;
  };

  const handleAction = async () => {
    // Veo video generation requires mandatory user-selected API key
    if (mode === 'ANIMATE') {
      const hasKey = await checkApiKey();
      if (!hasKey) return;
    }

    setLoading(true);
    setResult(null);
    setInsights(null);

    try {
      if (mode === 'GENERATE') {
        const url = await geminiService.generateImage(prompt);
        setResult(url);
      } else if (mode === 'EDIT' && uploadFile) {
        const url = await geminiService.editImage(uploadFile.split(',')[1], prompt);
        setResult(url);
      } else if (mode === 'ANIMATE' && uploadFile) {
        const url = await geminiService.generateVideo(prompt, uploadFile.split(',')[1]);
        setResult(url);
      } else if (mode === 'INSIGHTS' && uploadFile) {
        const res = await geminiService.analyzeMedia(uploadFile.split(',')[1], 'image/png', prompt || "What is in this image?");
        setInsights(res);
      }
    } catch (e: any) {
      // Re-prompt for API key if entity not found error occurs
      if (e.message?.includes("Requested entity was not found.") && window.aistudio) {
        await window.aistudio.openSelectKey();
      } else {
        alert("Action failed. Ensure you have a paid API key and billing enabled for video features.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setUploadFile(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="py-4 space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex gap-1 bg-white/5 p-1 rounded-2xl">
        {(['GENERATE', 'EDIT', 'ANIMATE', 'INSIGHTS'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${mode === m ? 'bg-cyan-500 text-black shadow-lg' : 'text-white/40 hover:text-white'}`}>{m}</button>
        ))}
      </div>

      <div className="glass-card p-5 rounded-3xl border border-white/10 space-y-4">
        {(mode !== 'GENERATE') && (
          <div onClick={() => fileInputRef.current?.click()} className="h-40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/5 transition-all">
            {uploadFile ? <img src={uploadFile} className="h-full w-full object-contain p-2" /> : (
              <>
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
                <p className="text-[10px] font-bold text-white/30 uppercase">Upload Reference</p>
              </>
            )}
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFile} />
          </div>
        )}

        <textarea 
          placeholder={mode === 'INSIGHTS' ? "What would you like to know?" : "Describe your creation..."}
          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm resize-none h-24 focus:outline-none focus:border-cyan-500 transition-all"
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
        />

        <button 
          onClick={handleAction}
          disabled={loading}
          className="w-full py-4 rounded-2xl font-black bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-xl active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Run Intelligence'}
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center py-10 gap-3">
          <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-bold text-cyan-400 animate-pulse">
            {mode === 'ANIMATE' ? 'Generating Video (may take minutes)...' : 'Nova is generating...'}
          </p>
          {mode === 'ANIMATE' && (
            <p className="text-[9px] text-white/40 text-center max-w-[200px]">
              Processing high-quality video generation. Please don't close this screen.
            </p>
          )}
        </div>
      )}

      {result && <div className="glass-card rounded-3xl overflow-hidden border border-white/10">{mode === 'ANIMATE' ? <video src={result} controls autoPlay loop className="w-full" /> : <img src={result} className="w-full" />}</div>}

      {insights && <div className="p-5 glass-card rounded-3xl border border-white/10 text-xs leading-relaxed text-white/80 whitespace-pre-wrap">{insights}</div>}
    </div>
  );
};
