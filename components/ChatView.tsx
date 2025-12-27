
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/gemini';
import { GroundingSource } from '../types';

export const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string, sources?: GroundingSource[] }[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [grounding, setGrounding] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    let fullText = '';
    let sources: GroundingSource[] = [];

    setMessages(prev => [...prev, { role: 'bot', text: '' }]);

    try {
      const stream = geminiService.chatStream(userMsg, thinking, grounding);
      for await (const chunk of stream) {
        fullText += chunk.text;
        if (chunk.sources) sources = chunk.sources;
        setMessages(prev => {
          const last = [...prev];
          last[last.length - 1] = { role: 'bot', text: fullText, sources };
          return last;
        });
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, I encountered an error.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <div className="flex items-center justify-between py-2 px-1 border-b border-white/5 mb-4">
        <div className="flex gap-2">
          <button onClick={() => setThinking(!thinking)} className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${thinking ? 'bg-purple-500 text-white' : 'bg-white/5 text-white/40'}`}>THINKING</button>
          <button onClick={() => setGrounding(!grounding)} className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${grounding ? 'bg-cyan-500 text-white' : 'bg-white/5 text-white/40'}`}>SEARCH</button>
        </div>
        <span className="text-[10px] font-bold text-white/30 tracking-widest uppercase">Nova Pro Chat</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar pb-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-cyan-500 text-black font-medium' : 'glass-card border border-white/10'}`}>
              {m.text}
              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-tighter text-white/40">Sources</p>
                  {m.sources.map((s, si) => (
                    <a key={si} href={s.uri} target="_blank" className="block text-cyan-400 text-[10px] underline truncate">{s.title}</a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && <div className="text-white/30 text-[10px] font-bold animate-pulse">Nova is thinking...</div>}
      </div>

      <div className="mt-4 flex gap-2">
        <input 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Ask anything..."
          className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 transition-all"
        />
        <button onClick={handleSend} className="p-3 rounded-2xl bg-cyan-500 text-black active:scale-90 transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
        </button>
      </div>
    </div>
  );
};
