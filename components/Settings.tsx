
import React, { useState } from 'react';

export const Settings: React.FC = () => {
  const [showGuide, setShowGuide] = useState(false);
  const currentUrl = window.location.origin + window.location.pathname;
  const shortcutUrl = `${currentUrl}?mode=listen`;

  return (
    <div className="py-4 space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-white/50 text-sm">Configure your Nova experience</p>
      </div>

      {/* Action Button Section */}
      <div className="glass-card overflow-hidden rounded-3xl border border-orange-500/20 shadow-xl shadow-orange-500/5">
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center text-xl font-bold shadow-inner">
                ⌥
              </div>
              <div>
                <h3 className="font-bold text-sm">Action Button</h3>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Native Integration</p>
              </div>
            </div>
            <button 
              onClick={() => setShowGuide(!showGuide)}
              className="text-xs font-bold text-orange-400 px-3 py-1.5 rounded-full bg-orange-500/10 hover:bg-orange-500/20 transition-all"
            >
              {showGuide ? 'Hide Guide' : 'Setup Guide'}
            </button>
          </div>
          
          {showGuide && (
            <div className="bg-black/40 rounded-2xl p-4 space-y-4 animate-in slide-in-from-top-4 duration-300">
              <div className="p-3 bg-orange-500/5 border border-orange-500/10 rounded-xl mb-2">
                <p className="text-[11px] text-white/70 font-medium leading-relaxed">
                  Nova can be mapped to your physical iPhone Action Button. Pressing it will launch Nova directly into <span className="text-orange-400 font-bold">Listening Mode</span>.
                </p>
              </div>

              <div className="space-y-3">
                <GuideStep num="1" text="Open iOS Shortcuts app" />
                <GuideStep num="2" text='Add Action: "URL"' />
                <GuideStep num="3" text={`Paste: ${shortcutUrl}`} />
                <GuideStep num="4" text='Add Action: "Open URLs"' />
                <GuideStep num="5" text="System Settings → Action Button → Pick this Shortcut" />
              </div>

              <div className="pt-2 border-t border-white/5 space-y-3">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(shortcutUrl);
                    alert("Shortcut URL copied to clipboard!");
                  }}
                  className="w-full py-3 bg-orange-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                  Copy Shortcut URL
                </button>
                 <div className="flex items-center justify-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                   <span className="text-[10px] text-orange-400 font-bold italic tracking-tight">Pro Tip: Works instantly even from the lock screen.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Intelligence</h3>
        <div className="glass-card rounded-2xl overflow-hidden divide-y divide-white/5 border border-white/5">
          <SettingItem label="Proactive Intelligence" value="Always On" />
          <SettingItem label="Voice Profile" value="Zephyr (Premium)" />
          <SettingItem label="Response Mode" value="Concise" />
          <SettingItem label="On-Device Analysis" value="Active" />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Legal & Info</h3>
        <div className="glass-card rounded-2xl p-4 text-xs text-white/40 space-y-3 border border-white/5">
          <div className="flex justify-between items-center">
            <span>Core Model</span>
            <span className="text-white font-medium bg-white/5 px-2 py-0.5 rounded-lg">Gemini 3 Flash</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Visual Engine</span>
            <span className="text-white font-medium bg-white/5 px-2 py-0.5 rounded-lg">Imagen 3 & Veo</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Build Version</span>
            <span className="text-cyan-400 font-mono">2.5.3-stable</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const GuideStep = ({ num, text }: { num: string, text: string }) => (
  <div className="flex items-start gap-3">
    <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-white shrink-0 mt-0.5">
      {num}
    </div>
    <span className="text-[11px] text-white/60 leading-relaxed break-all">{text}</span>
  </div>
);

const SettingItem = ({ label, value }: { label: string, value: string }) => (
  <div className="flex items-center justify-between p-4 hover:bg-white/5 cursor-pointer transition-colors group">
    <span className="text-sm font-medium text-white/80">{label}</span>
    <span className="text-xs text-cyan-400 font-bold flex items-center gap-1">
      {value} 
      <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
    </span>
  </div>
);
