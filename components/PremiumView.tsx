
import React, { useState } from 'react';
import { ICONS } from '../constants';

interface PremiumViewProps {
  onUpgrade: () => void;
  isPremium: boolean;
}

export const PremiumView: React.FC<PremiumViewProps> = ({ onUpgrade, isPremium }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const pricing = {
    monthly: 14.99,
    yearly: 9.99, // monthly equivalent
    yearlyTotal: 119.88
  };

  return (
    <div className="py-6 space-y-8 animate-in fade-in zoom-in-95 duration-700 pb-24">
      {/* Hero Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex p-4 rounded-3xl bg-gradient-to-br from-cyan-500 to-purple-600 shadow-2xl shadow-cyan-500/20 mb-2">
          <ICONS.Diamond className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tight">
          Unlock Nova <span className="text-cyan-400">Pro</span>
        </h1>
        <p className="text-white/60 text-sm max-w-[280px] mx-auto leading-relaxed">
          Elevate your daily workflow with unrestricted intelligence and creative power.
        </p>
      </div>

      {/* Billing Toggle */}
      {!isPremium && (
        <div className="flex justify-center">
          <div className="bg-white/5 p-1 rounded-2xl flex border border-white/10 relative">
            <button 
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all relative z-10 ${billingCycle === 'monthly' ? 'text-white' : 'text-white/40'}`}
            >
              Monthly
            </button>
            <button 
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all relative z-10 ${billingCycle === 'yearly' ? 'text-white' : 'text-white/40'}`}
            >
              Yearly
              <span className="absolute -top-3 -right-2 bg-cyan-500 text-[8px] text-black font-black px-1.5 py-0.5 rounded-full uppercase">Save 30%</span>
            </button>
            <div 
              className={`absolute top-1 bottom-1 bg-white/10 rounded-xl transition-all duration-300 ${billingCycle === 'monthly' ? 'left-1 w-[85px]' : 'left-[88px] w-[85px]'}`} 
            />
          </div>
        </div>
      )}

      {/* Tiers Comparison */}
      <div className="space-y-4">
        {/* Nova Free */}
        <div className="glass-card p-5 rounded-3xl border border-white/5 opacity-60">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-lg">Nova Free</h3>
              <p className="text-[10px] text-white/40 uppercase font-black">Standard Intelligence</p>
            </div>
            <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded-lg">Current</span>
          </div>
          <ul className="space-y-2 text-xs text-white/70">
            <ComparisonItem included={true} text="10 Images per Day" />
            <ComparisonItem included={true} text="5 Videos per Day" />
            <ComparisonItem included={true} text="Standard Voice Model" />
            <ComparisonItem included={false} text="Deep Context Persistence" />
          </ul>
        </div>

        {/* Nova Pro Card */}
        <div className={`p-0.5 rounded-[32px] transition-all duration-500 ${isPremium ? 'bg-cyan-500/20' : 'bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 shadow-2xl shadow-cyan-500/20 scale-105'}`}>
          <div className="bg-black rounded-[30px] p-6 space-y-6 relative overflow-hidden">
            {!isPremium && (
              <div className="absolute top-0 right-0 p-4">
                <div className="bg-cyan-500 text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">Recommended</div>
              </div>
            )}
            
            <div className="space-y-1">
              <h3 className="font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Nova Pro</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black">${billingCycle === 'monthly' ? pricing.monthly : pricing.yearly}</span>
                <span className="text-white/40 text-xs font-bold">/ month</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-[10px] text-cyan-400/60 font-bold">$119.88 billed annually</p>
              )}
            </div>

            <ul className="space-y-3">
              <ComparisonItem included={true} text="100 Images / 2 Days (High Priority)" pro />
              <ComparisonItem included={true} text="40 Videos / Week (Veo 3.1 Pro)" pro />
              <ComparisonItem included={true} text="Zephyr Ultra AI Voice" pro />
              <ComparisonItem included={true} text="Deep Context & Infinite Memory" pro />
              <ComparisonItem included={true} text="Ad-Free Global Experience" pro />
            </ul>

            {isPremium ? (
              <div className="w-full py-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-black text-center flex items-center justify-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,1)]" />
                PRO ACCESS ACTIVE
              </div>
            ) : (
              <button 
                onClick={onUpgrade}
                className="w-full py-4 rounded-2xl font-black bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-xl shadow-purple-600/20 active:scale-95 transition-all text-lg hover:brightness-110"
              >
                Get Nova Pro
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Trust Footer */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-6 opacity-40">
           <div className="flex flex-col items-center">
             <svg className="w-5 h-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
             <span className="text-[8px] uppercase font-bold tracking-widest">Secure</span>
           </div>
           <div className="flex flex-col items-center">
             <svg className="w-5 h-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
             <span className="text-[8px] uppercase font-bold tracking-widest">Flexible</span>
           </div>
           <div className="flex flex-col items-center">
             <svg className="w-5 h-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/></svg>
             <span className="text-[8px] uppercase font-bold tracking-widest">Cloud Sync</span>
           </div>
        </div>
        
        <p className="text-[10px] text-white/30 max-w-[240px] mx-auto">
          Subscriptions will be charged to your card on file and can be managed via system settings.
        </p>
        
        {!isPremium && (
          <button className="text-[10px] text-white/40 hover:text-white underline underline-offset-4 font-bold">Restore Purchase</button>
        )}
      </div>
    </div>
  );
};

const ComparisonItem = ({ included, text, pro }: { included: boolean, text: string, pro?: boolean }) => (
  <li className="flex items-center gap-3">
    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${included ? (pro ? 'bg-cyan-400 text-black' : 'bg-white/20 text-white') : 'bg-red-500/10 text-red-500'}`}>
      {included ? (
        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
      ) : (
        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
      )}
    </div>
    <span className={`text-[11px] ${included ? 'text-white/80 font-medium' : 'text-white/30 italic'}`}>{text}</span>
  </li>
);
