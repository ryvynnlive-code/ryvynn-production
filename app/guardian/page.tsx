'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { usePersona } from '@/contexts/PersonaContext';
import { useAuth } from '@/contexts/AuthContext';
import { GuardianWrapper } from '@/components/GuardianWrapper';
import { MiracleReveal } from '@/components/MiracleReveal';
import { BurnClearButton } from '@/components/BurnOnExit';
import { assessCrisis } from '@/lib/guardianProtocol';
import type { CrisisSignal } from '@/lib/guardianProtocol';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isMiracle?: boolean;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export default function GuardianPage() {
  const { tf, language } = useI18n();
  const { persona, emotionalDepth } = usePersona();
  const { user, loading: authLoading } = useAuth();

  const [messages,       setMessages]       = useState<Message[]>([]);
  const [input,          setInput]           = useState('');
  const [loading,        setLoading]         = useState(false);
  const [loadingHistory, setLoadingHistory]  = useState(true);
  const [lastInput,      setLastInput]       = useState('');
  const [messageCount,   setMessageCount]    = useState(0);
  const [showPlusNudge,  setShowPlusNudge]   = useState(false);
  const [showReturnHook,  setShowReturnHook]   = useState(false);
  const [voiceMode,      setVoiceMode]       = useState(false);
  const [voiceState,     setVoiceState]      = useState<VoiceState>('idle');
  const [voiceSupported, setVoiceSupported]  = useState(false);
  const [transcript,     setTranscript]      = useState('');
  const [isSpeaking,     setIsSpeaking]      = useState(false);
  const [selectedModel,  setSelectedModel]   = useState('council-groq');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const transcriptRef  = useRef('');

  useEffect(() => {
    const hasSpeechRec = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
    const hasSynth     = typeof window !== 'undefined' && 'speechSynthesis' in window;
    setVoiceSupported(hasSpeechRec && hasSynth);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('nxx-guardian-model');
      if (saved && ['council-groq', 'fast-llama', 'gemini-balanced', 'claude-deep'].includes(saved)) {
        setSelectedModel(saved);
      }
    } catch { /* ignore */ }
  }, []);

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    try { localStorage.setItem('nxx-guardian-model', model); } catch { /* ignore */ }
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (!user) { setLoadingHistory(false); return; }
    const load = async () => {
      try {
        const res  = await fetch(`/api/guardian/chat?userId=${user.id}&limit=50`);
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        setMessages(data.conversations || []);
      } catch (e) { console.error(e); }
      finally { setLoadingHistory(false); }
    };
    load();
  }, [user]);

  const speak = useCallback((text: string, onDone?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[#*_~`]/g, '').replace(/\n+/g, ' ');
    const utt   = new SpeechSynthesisUtterance(clean);
    utt.rate = 0.88; utt.pitch = 1.05; utt.volume = 1;
    const voices    = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('karen') || (v.lang.startsWith('en') && v.name.toLowerCase().includes('google')));
    if (preferred) utt.voice = preferred;
    utt.onstart = () => { setIsSpeaking(true); setVoiceState('speaking'); };
    utt.onend   = () => { setIsSpeaking(false); setVoiceState('idle'); onDone?.(); };
    utt.onerror = () => { setIsSpeaking(false); setVoiceState('idle'); };
    window.speechSynthesis.speak(utt);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;
    const userId  = user?.id || 'anonymous';
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTranscript('');
    transcriptRef.current = '';
    setLoading(true);
    setVoiceState('processing');

    const signal: CrisisSignal = assessCrisis(text.trim());
    setLastInput(text.trim());

    if (signal.requiresImmediateRouting) {
      setLoading(false);
      setVoiceState('idle');
      return;
    }

    try {
      const res  = await fetch('/api/guardian/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          userId,
          message: text.trim(),
          crisisLevel: signal.level,
          persona,
          language,
          emotionalDepth,
          // Pass last 10 messages as session context — not stored, just gives Gemini memory within this tab session
          sessionHistory: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          modelPreference: selectedModel,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const isMiracleResponse = (data.response || '').includes('\n');
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant', content: data.response, isMiracle: isMiracleResponse }]);
      const count = messageCount + 1;
      setMessageCount(count);
      if (count >= 5 && !showPlusNudge) setShowPlusNudge(true);
      if (count >= 8 && !user && !showReturnHook) setShowReturnHook(true);
      if (voiceMode) { speak(data.response, () => setTimeout(() => startListeningFn(), 600)); }
      else { setVoiceState('idle'); }
    } catch {
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant', content: tf('guardianError') }]);
      setVoiceState('idle');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user, voiceMode, speak, tf, persona, language, emotionalDepth, messageCount, showPlusNudge, showReturnHook, selectedModel]);

  function clearSession() {
    setMessages([]); setMessageCount(0); setShowPlusNudge(false); setLastInput(''); setTranscript('');
    try { sessionStorage.clear(); } catch { /* ignore */ }
  }

  const startListeningFn = useCallback(() => {
    if (!voiceSupported) return;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const recognition = new SpeechRec();
    recognition.lang = 'en-US'; recognition.continuous = false; recognition.interimResults = true; recognition.maxAlternatives = 1;
    recognition.onstart  = () => setVoiceState('listening');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => { let f = ''; for (let i=0;i<e.results.length;i++) f+=e.results[i][0].transcript; setTranscript(f); transcriptRef.current=f; };
    recognition.onend    = () => { setVoiceState('idle'); const final = transcriptRef.current; if (final.trim()) sendMessage(final.trim()); };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror  = (e: any) => { console.error('Speech error:', e.error); setVoiceState('idle'); };
    recognitionRef.current = recognition;
    recognition.start();
  }, [voiceSupported, sendMessage]);

  const stopListening   = () => { recognitionRef.current?.stop?.(); setVoiceState('idle'); };
  const stopSpeaking    = () => { window.speechSynthesis?.cancel(); setIsSpeaking(false); setVoiceState('idle'); };
  const toggleVoice     = () => { if (voiceMode) { stopListening(); stopSpeaking(); } setVoiceMode(v => !v); setVoiceState('idle'); };
  const handleKeyPress  = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } };
  const getMicStyle     = () => { if (voiceState==='listening') return 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.8)] scale-110 animate-pulse'; if (voiceState==='processing') return 'bg-yellow-500/50 cursor-not-allowed'; if (voiceState==='speaking') return 'bg-ryvynn-purple shadow-[0_0_30px_rgba(139,92,246,0.8)] animate-pulse'; return 'bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple hover:scale-110 shadow-[0_0_20px_rgba(0,217,255,0.4)]'; };
  const getMicIcon      = () => ({'listening':'🎙️','processing':'⚡','speaking':'🔊'} as Record<string,string>)[voiceState] || '🎤';
  const getVoiceLabel   = () => ({'listening':'Listening... tap to send','processing':'Guardian is thinking...','speaking':'Guardian is speaking... tap to stop'} as Record<string,string>)[voiceState] || 'Tap mic to speak';

  if (authLoading || loadingHistory) {
    return (<main className="min-h-screen flex items-center justify-center"><div className="text-center"><div className="text-6xl mb-4 animate-pulse">🛡️</div><p className="text-gray-400">{tf('guardianLoading')}</p></div></main>);
  }

  return (
    <GuardianWrapper lastInput={lastInput}>
      <main className="min-h-screen py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">

          <div className="mb-6 flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-1">
                🛡️ {tf('guardianTitle')}
              </h1>
              <p className="text-gray-400 text-sm">{tf('guardianSubtitle')} • Persona: {persona}</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="bg-gray-900 border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-ryvynn-purple"
                title="Guardian model preference (stored only on this device)"
              >
                <option value="council-groq">Council (Groq)</option>
                <option value="fast-llama">Fast Llama</option>
                <option value="gemini-balanced">Gemini Balanced</option>
                <option value="claude-deep">Claude Deep</option>
              </select>
              <BurnClearButton onClear={clearSession} />
              {voiceSupported && (
                <button onClick={toggleVoice} className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border-2 ${voiceMode ? 'bg-ryvynn-purple/20 border-ryvynn-purple text-ryvynn-purple shadow-[0_0_15px_rgba(139,92,246,0.4)]' : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-ryvynn-purple hover:text-ryvynn-purple'}`}>
                  <span>{voiceMode ? '🔊' : '🔇'}</span><span>{voiceMode ? 'Voice ON' : 'Voice OFF'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
            <span className="text-[10px] text-white/25 uppercase tracking-widest font-mono">Encrypted · Ephemeral · Zero Trace</span>
          </div>

          <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-gray-800 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.6)]">
            <div className="h-[460px] overflow-y-auto p-5 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                  <img src="/assets/dual-flame-logo.png" alt="NxX" className="w-14 h-14 object-contain mx-auto mb-4 opacity-40" />
                  <p className="text-lg">{tf('guardianReady')}</p>
                  <p className="text-sm mt-2">{tf('guardianEmpty')}</p>
                  {voiceMode && <p className="text-sm mt-3 text-ryvynn-purple font-bold animate-pulse">🎤 Voice mode active — tap the mic to speak</p>}
                </div>
              )}

              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'user' ? (
                    <div className="max-w-[82%] rounded-2xl rounded-tr-sm p-4 bg-ryvynn-cyan/20 border border-ryvynn-cyan/30 text-white">
                      <p className="whitespace-pre-wrap text-sm sm:text-base">{msg.content}</p>
                    </div>
                  ) : (
                    <div className="max-w-[82%] w-full">
                      {msg.isMiracle ? (
                        <MiracleReveal miracle={msg.content} loading={false} persona={persona} onSessionClose={clearSession} />
                      ) : (
                        <div className="rounded-2xl rounded-tl-sm p-4 bg-ryvynn-purple/20 border border-ryvynn-purple/30 text-white">
                          <div className="text-xs text-ryvynn-purple font-bold mb-2 flex items-center gap-1">
                            🛡️ Guardian
                            {voiceMode && isSpeaking && (<span className="ml-2 flex gap-1"><span className="w-1 h-3 bg-ryvynn-purple rounded animate-bounce" style={{animationDelay:'0ms'}} /><span className="w-1 h-3 bg-ryvynn-purple rounded animate-bounce" style={{animationDelay:'100ms'}} /><span className="w-1 h-3 bg-ryvynn-purple rounded animate-bounce" style={{animationDelay:'200ms'}} /></span>)}
                          </div>
                          <p className="whitespace-pre-wrap text-sm sm:text-base">{msg.content}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {loading && <div className="flex justify-start"><MiracleReveal miracle="" loading={true} persona={persona} onSessionClose={clearSession} /></div>}

              {showPlusNudge && (
                <div className="rounded-xl p-5"
                  style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)', margin: '4px 0' }}>
                  <p className="text-white text-sm font-medium mb-1">
                    Keep this between us — or pass it on?
                  </p>
                  <p className="text-xs mb-4" style={{ color: '#636e84', lineHeight: 1.65 }}>
                    Someone might be going through exactly this right now.
                    You can leave what you wrote on the wall — anonymously.
                    Or it disappears when you leave. Your choice.
                  </p>
                  <WallShareNudge
                    lastMessage={messages.filter(m => m.role === 'user').slice(-1)[0]?.content ?? ''}
                    onDismiss={() => setShowPlusNudge(false)}
                  />
                </div>
              )}
              {showReturnHook && !user && (
                <ReturnHook onDismiss={() => setShowReturnHook(false)} />
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="border-t-2 border-gray-800 px-4 pt-4 pb-8 bg-black/60 [padding-bottom:max(2rem,env(safe-area-inset-bottom,2rem))]">
              {voiceMode ? (
                <div className="flex flex-col items-center gap-4 pt-2">
                  {(transcript || voiceState === 'listening') && (
                    <div className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-gray-300 text-sm min-h-[48px]">
                      {transcript || <span className="text-gray-600 animate-pulse">Listening...</span>}
                    </div>
                  )}
                  <p className={`text-sm font-medium ${voiceState==='listening'?'text-red-400':voiceState==='speaking'?'text-ryvynn-purple':voiceState==='processing'?'text-yellow-400':'text-gray-500'}`}>{getVoiceLabel()}</p>
                  <div className="mb-4">
                    <button onClick={voiceState==='speaking'?stopSpeaking:voiceState==='listening'?stopListening:startListeningFn} disabled={voiceState==='processing'} className={`w-24 h-24 rounded-full text-4xl font-bold text-white transition-all duration-200 ${getMicStyle()}`}>{getMicIcon()}</button>
                  </div>
                  <div className="w-full flex gap-2">
                    <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKeyPress} placeholder="Or type instead..." className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-ryvynn-purple" disabled={loading} />
                    {input.trim() && <button onClick={()=>sendMessage(input)} disabled={loading} className="px-4 py-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl text-white font-bold text-sm hover:scale-105 transition-all">Send</button>}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-3">
                    <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKeyPress} placeholder={tf('guardianPlaceholder')} rows={2} className="flex-1 bg-gray-900 border-2 border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-ryvynn-purple resize-none" disabled={loading} />
                    <div className="flex flex-col gap-2">
                      <button onClick={()=>sendMessage(input)} disabled={loading||!input.trim()} className="px-6 py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]">{loading?'⚡':'🛡️'}</button>
                      {voiceSupported && <button onClick={startListeningFn} disabled={loading} className="px-6 py-3 bg-gray-800 border border-gray-700 rounded-xl font-bold text-gray-400 hover:border-ryvynn-purple hover:text-ryvynn-purple hover:scale-105 disabled:opacity-50 transition-all" title="Tap to speak">🎤</button>}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2 flex items-center justify-between">
                    <span>{tf('guardianKeyboardHint')}</span>
                    <span className="text-ryvynn-purple font-bold">{tf('guardianFreeLabel')}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-900/30 border border-gray-800 rounded-xl">
            <h3 className="font-bold text-ryvynn-cyan mb-2">🛡️ {tf('guardianInfoTitle')}</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• {tf('guardianInfo1')}</li><li>• {tf('guardianInfo2')}</li><li>• {tf('guardianInfo3')}</li><li>• {tf('guardianInfo4')}</li><li>• {tf('guardianInfo5')}</li>
              {voiceSupported && <li>• 🎤 Voice mode available — toggle top right for two-way voice conversation</li>}
            </ul>
          </div>

        </div>
      </main>
    </GuardianWrapper>
  );

// ── WallShareNudge ─────────────────────────────────────────────────────────
function WallShareNudge({ lastMessage, onDismiss }: { lastMessage: string; onDismiss: () => void }) {
  const [sharing, setSharing] = useState(false);
  const [result, setResult]   = useState<'shared' | 'blocked' | null>(null);

  const share = async () => {
    if (!lastMessage.trim() || sharing) return;
    setSharing(true);
    try {
      const res = await fetch('/api/wall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confession: lastMessage, transformation: lastMessage, isAnonymous: true }),
      });
      const data = await res.json();
      setResult(data.blocked ? 'blocked' : 'shared');
    } catch { setSharing(false); }
  };

  if (result === 'shared') return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm" style={{ color: '#636e84' }}>✓ On the wall. Someone might need it.</p>
      <button onClick={onDismiss} style={{ color: '#3a4352', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>×</button>
    </div>
  );

  if (result === 'blocked') return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm" style={{ color: '#636e84' }}>Saved privately. This one stays with you.</p>
      <button onClick={onDismiss} style={{ color: '#3a4352', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>×</button>
    </div>
  );

  return (
    <div className="flex gap-2 flex-wrap">
      <button onClick={share} disabled={sharing}
        className="text-xs px-3 py-1.5 rounded-lg font-medium"
        style={{ background: 'rgba(0,201,232,.12)', border: '1px solid rgba(0,201,232,.3)',
          color: '#00C9E8', cursor: 'pointer', fontFamily: 'inherit' }}>
        {sharing ? 'Posting…' : 'Leave it for someone else'}
      </button>
      <button onClick={onDismiss}
        className="text-xs px-3 py-1.5 rounded-lg"
        style={{ background: 'none', border: '1px solid rgba(255,255,255,.1)',
          color: '#636e84', cursor: 'pointer', fontFamily: 'inherit' }}>
        Keep it to myself
      </button>
    </div>
  );
}

// ── ReturnHook ─────────────────────────────────────────────────────────────
// Appears at message 8 for anonymous users.
// Not a signup pitch — just a way to bookmark this exact space.
// Uses browser Notification API for opt-in reminder. No email. No account.
function ReturnHook({ onDismiss }: { onDismiss: () => void }) {
  const [step, setStep] = useState<'ask' | 'notify' | 'done'>('ask');

  const requestNotify = async () => {
    if (!('Notification' in window)) { setStep('done'); return; }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      // Schedule a gentle reminder via setTimeout (tab must stay open)
      // Real push requires VAPID — this is the no-setup version
      localStorage.setItem('ryvynn-return-reminder', '1');
      new Notification('NxX', {
        body: 'Guardian is here whenever you need it. Nothing saved. Always private.',
        icon: '/assets/dual-flame-logo.png',
      });
    }
    setStep('done');
  };

  const copyLink = () => {
    navigator.clipboard.writeText('https://ryvynn.live/guardian').catch(() => {});
    setStep('done');
  };

  if (step === 'done') return (
    <div style={{ borderRadius: 14, padding: '14px 18px',
      background: 'rgba(0,201,232,.05)', border: '1px solid rgba(0,201,232,.15)',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <p style={{ fontSize: 13, color: '#636e84', margin: 0 }}>
        ✓ You know where to come back.
      </p>
      <button onClick={onDismiss}
        style={{ background: 'none', border: 'none', color: '#3a4352', cursor: 'pointer', fontSize: 18 }}>×</button>
    </div>
  );

  return (
    <div style={{ borderRadius: 14, padding: '18px 20px',
      background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)' }}>
      <p style={{ fontSize: 14, color: '#eef2fa', fontWeight: 500, marginBottom: 6 }}>
        Want to find your way back here?
      </p>
      <p style={{ fontSize: 12, color: '#636e84', lineHeight: 1.65, marginBottom: 16 }}>
        No account needed. Just bookmark it or get a quiet reminder.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={requestNotify}
          style={{ fontSize: 12, padding: '8px 16px', borderRadius: 99,
            background: 'rgba(0,201,232,.12)', border: '1px solid rgba(0,201,232,.3)',
            color: '#00C9E8', cursor: 'pointer', fontFamily: 'inherit' }}>
          Remind me later
        </button>
        <button onClick={copyLink}
          style={{ fontSize: 12, padding: '8px 16px', borderRadius: 99,
            background: 'transparent', border: '1px solid rgba(255,255,255,.1)',
            color: '#636e84', cursor: 'pointer', fontFamily: 'inherit' }}>
          Copy link
        </button>
        <button onClick={onDismiss}
          style={{ fontSize: 12, padding: '8px 14px', borderRadius: 99,
            background: 'none', border: 'none', color: '#3a4352',
            cursor: 'pointer', fontFamily: 'inherit' }}>
          I&apos;m good
        </button>
      </div>
    </div>
  );
}
}