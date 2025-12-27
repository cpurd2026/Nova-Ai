
import React from 'react';
import { AppView } from '../types';
import { ICONS } from '../constants';

export const Layout: React.FC<{ children: React.ReactNode, activeView: AppView, setActiveView: (v: AppView) => void, isPremium: boolean }> = ({ children, activeView, setActiveView, isPremium }) => {
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-black text-white relative overflow-hidden">
      <header className="p-4 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center font-black text-xs">N</div>
          <span className="font-black text-lg">Nova <span className="text-cyan-400">AI</span></span>
        </div>
        <button onClick={() => setActiveView(AppView.PREMIUM)} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${isPremium ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-white/10'}`}>
          {isPremium ? 'PRO ACTIVE' : 'UPGRADE'}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-24 custom-scrollbar">
        {children}
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] glass-card rounded-[2rem] p-2 flex justify-around z-50">
        <NavBtn act={activeView === AppView.ASSISTANT} clk={() => setActiveView(AppView.ASSISTANT)} icon={<ICONS.Assistant className="w-6 h-6" />} lbl="Live" />
        <NavBtn act={activeView === AppView.CHAT} clk={() => setActiveView(AppView.CHAT)} icon={<ICONS.Search className="w-6 h-6" />} lbl="Chat" />
        <NavBtn act={activeView === AppView.CREATION} clk={() => setActiveView(AppView.CREATION)} icon={<ICONS.Creation className="w-6 h-6" />} lbl="Create" />
        <NavBtn act={activeView === AppView.SETTINGS} clk={() => setActiveView(AppView.SETTINGS)} icon={<ICONS.Settings className="w-6 h-6" />} lbl="Setup" />
      </nav>
    </div>
  );
};

const NavBtn = ({ act, clk, icon, lbl }: { act: boolean, clk: () => void, icon: any, lbl: string }) => (
  <button onClick={clk} className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${act ? 'text-cyan-400 bg-cyan-400/5 shadow-inner' : 'text-white/30'}`}>
    {icon}
    <span className="text-[9px] font-black uppercase tracking-widest">{lbl}</span>
  </button>
);
