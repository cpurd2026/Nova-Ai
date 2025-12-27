import React, { useState } from 'react';
import { AppPermission } from '../types';

const INITIAL_APPS: AppPermission[] = [
  { id: 'cal', name: 'Calendar', icon: '📅', granted: true, description: 'Manage schedules, invitations and reminders.' },
  { id: 'msg', name: 'Messages', icon: '💬', granted: false, description: 'Draft and send smart replies to contacts.' },
  { id: 'mai', name: 'Mail', icon: '✉️', granted: false, description: 'Summarize long threads and find attachments.' },
  { id: 'con', name: 'Contacts', icon: '👤', granted: true, description: 'Quick lookup for calls and meeting participants.' },
  { id: 'pho', name: 'Photos', icon: '🖼️', granted: false, description: 'Visual search for people, places and documents.' },
  { id: 'not', name: 'Notes', icon: '📝', granted: true, description: 'Sync intelligence with your personal thoughts.' },
];

export const PermissionsPanel: React.FC = () => {
  const [apps, setApps] = useState<AppPermission[]>(INITIAL_APPS);

  const isAllGranted = apps.every(app => app.granted);

  const togglePermission = (id: string) => {
    setApps(prev => prev.map(app => app.id === id ? { ...app, granted: !app.granted } : app));
  };

  const setBlanketAccess = (granted: boolean) => {
    setApps(prev => prev.map(app => ({ ...app, granted })));
  };

  return (
    <div className="py-4 space-y-6 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">App Intelligence</h1>
        <p className="text-white/50 text-sm">Control what Nova can access</p>
      </div>

      <div className="glass-card p-5 rounded-3xl space-y-4 border border-cyan-500/10">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold">Blanket Access</h3>
            <p className="text-[10px] text-white/40">Enable full system awareness for Nova</p>
          </div>
          <button 
            onClick={() => setBlanketAccess(!isAllGranted)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${isAllGranted ? 'bg-cyan-500 text-white shadow-lg' : 'bg-white/5 text-white/50 border border-white/10'}`}
          >
            {isAllGranted ? 'Full Access Active' : 'Enable All'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Individual Permissions</h3>
        {apps.map(app => (
          <div key={app.id} className="glass-card p-4 rounded-2xl flex items-center gap-4 transition-all hover:bg-white/10 border border-white/5">
            <div className="w-12 h-12 rounded-2xl bg-black/40 flex items-center justify-center text-2xl shadow-inner border border-white/5">
              {app.icon}
            </div>
            <div className="flex-1 space-y-0.5">
              <h3 className="font-bold text-sm">{app.name}</h3>
              <p className="text-[10px] text-white/40 leading-tight">{app.description}</p>
            </div>
            <button 
              onClick={() => togglePermission(app.id)}
              className={`w-12 h-6 rounded-full transition-all relative shrink-0 ${app.granted ? 'bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.4)]' : 'bg-white/10'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all ${app.granted ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex gap-3">
        <div className="w-5 h-5 rounded-full bg-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
           <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path></svg>
        </div>
        <div>
          <h4 className="text-[11px] font-bold text-cyan-400 mb-0.5">Zero-Knowledge Processing</h4>
          <p className="text-[10px] text-white/60 leading-relaxed">
            Nova uses end-to-end encryption. Your private data is processed but never stored by Google or third parties.
          </p>
        </div>
      </div>
    </div>
  );
};