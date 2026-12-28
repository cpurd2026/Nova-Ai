import { useEffect, useRef, useState } from 'react';
import { ArrowUp, AudioLines, Check, FileText, Globe2, Menu, Mic, Paperclip, Plus, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

type Attachment = { name: string; type: string; data: string };
type Message = { role: 'user' | 'assistant'; content: string; files?: string[] };
type SpeechRecognitionLike = {
  lang: string; interimResults: boolean; onresult: ((event: any) => void) | null;
  onend: (() => void) | null; start: () => void; stop: () => void;
};
declare global { interface Window { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike } }

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [provider, setProvider] = useState('local');
  const [research, setResearch] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  async function send() {
    const text = draft.trim();
    if ((!text && !files.length) || busy) return;
    const outgoing = [...files];
    setMessages(old => [...old, { role: 'user', content: text || 'Please review these attachments.', files: outgoing.map(f => f.name) }]);
    setDraft(''); setFiles([]); setBusy(true); setError('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, { role: 'user', content: text || 'Please review these attachments.' }], attachments: outgoing, provider })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'The assistant could not respond.');
      setMessages(old => [...old, { role: 'assistant', content: data.reply }]);
      if (voice && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.reply);
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }

  function listen() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setError('Speech recognition is not supported in this browser.'); return; }
    if (listening) { setListening(false); return; }
    const recognition = new Recognition();
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = true;
    recognition.onresult = event => {
      const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join('');
      setDraft(transcript);
    };
    recognition.onend = () => setListening(false);
    setListening(true); recognition.start();
  }

  async function runResearch() {
    if (!draft.trim() || busy) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/research', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: draft.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Research is unavailable.');
      const result = (data.results || []).map((r: any) => `• ${r.title || 'Source'}\n${r.url}\n${r.description || ''}`).join('\n\n');
      setMessages(old => [...old, { role: 'user', content: `Research: ${draft.trim()}` }, { role: 'assistant', content: result || 'No results were returned.' }]);
      setDraft('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Research failed.'); }
    finally { setBusy(false); }
  }

  function attach(list: FileList | null) {
    if (!list) return;
    Array.from(list).slice(0, 5).forEach(file => {
      if (file.size > 8 * 1024 * 1024) { setError(`${file.name} is larger than 8 MB.`); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const raw = String(reader.result || '');
        setFiles(old => [...old, { name: file.name, type: file.type, data: raw.split(',')[1] || '' }]);
      };
      reader.readAsDataURL(file);
    });
  }

  return <main className="shell">
    <aside className="rail">
      <div className="brand"><div className="brand-mark"><AudioLines size={19}/></div><span>SCULLY</span></div>
      <button className="new-chat" onClick={() => { setMessages([]); setError(''); }}><Plus size={17}/> New chat</button>
      <div className="rail-label">WORKSPACE</div>
      <div className="rail-item active"><Sparkles size={16}/> Assistant</div>
      <div className="rail-item"><FileText size={16}/> Files <span className="soon">soon</span></div>
      <div className="rail-bottom"><div className="status-dot"/><div><b>Private workspace</b><small>Running on your setup</small></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="mobile-brand"><AudioLines size={18}/> SCULLY</div><div className="top-right"><span className="connection"><i/> {provider === 'local' ? 'Local model' : 'Cloud model'}</span><select value={provider} onChange={e => setProvider(e.target.value)} aria-label="AI provider"><option value="local">Local · Ollama</option><option value="cloud">Cloud · API</option></select></div></header>
      <div className="conversation">
        {messages.length === 0 ? <div className="welcome"><div className="welcome-icon"><Sparkles size={23}/></div><div className="eyebrow">YOUR PERSONAL AI</div><h1>What can I help<br/><em>you figure out?</em></h1><p>Chat, explore ideas, or drop in a file to get started.</p><div className="suggestions"><button onClick={() => setDraft('Help me plan a project from start to finish.')}> <span>↗</span> Plan a project</button><button onClick={() => setDraft('Explain a tricky topic in simple terms.')}> <span>✳</span> Learn something</button><button onClick={() => setDraft('Review the files I upload and summarise them.')}> <span>⌁</span> Review a file</button></div></div> :
        <div className="messages">{messages.map((m,i) => <article className={`message ${m.role}`} key={i}><div className="avatar">{m.role === 'assistant' ? <AudioLines size={16}/> : 'Y'}</div><div className="message-body"><div className="message-role">{m.role === 'assistant' ? 'SCULLY' : 'YOU'}</div><div className="message-text">{m.content}</div>{m.files?.map(f => <div className="file-chip" key={f}><FileText size={13}/>{f}</div>)}</div></article>)}{busy && <div className="thinking"><span/><span/><span/> SCULLY is thinking</div>}<div ref={bottomRef}/></div>}
      </div>
      <div className="composer-wrap">
        {error && <div className="error">{error}<button onClick={() => setError('')}><X size={14}/></button></div>}
        {files.length > 0 && <div className="attachments">{files.map((f,i) => <div className="file-chip" key={i}><FileText size={13}/>{f.name}<button onClick={() => setFiles(old => old.filter((_,j)=>j!==i))}><X size={13}/></button></div>)}</div>}
        <div className="composer">
          <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Message SCULLY..." rows={1}/>
          <div className="composer-actions"><input ref={inputRef} type="file" multiple accept="image/*,.txt,.md,.pdf,.doc,.docx" hidden onChange={e => attach(e.target.files)}/><button className="tool" title="Attach files" onClick={() => inputRef.current?.click()}><Paperclip size={17}/></button><button className={listening ? 'tool active-tool' : 'tool'} title="Voice input" onClick={listen}><Mic size={17}/></button><button className={voice ? 'tool active-tool' : 'tool'} title="Spoken replies" onClick={() => setVoice(v => !v)}>{voice ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button><button className="tool research" title="Search the web with Firecrawl" onClick={runResearch}><Globe2 size={16}/><span>Research</span></button><button className="send" onClick={send} disabled={busy || (!draft.trim() && !files.length)}><ArrowUp size={18}/></button></div>
        </div>
        <div className="composer-note">SCULLY can make mistakes. Check important information.</div>
      </div>
    </section>
  </main>;
}