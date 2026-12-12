'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

type VoiceJournalState = 'idle' | 'listening' | 'confirming' | 'saving' | 'done' | 'error';

const PASSPHRASE_KEY = 'nxx-private-passphrase';

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for journal encryption.\n\nStays only on this device. Server never sees it.'
    );
    if (pass && pass.trim().length >= 8) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export function VoiceJournalButton() {
  const { user, session } = useAuth();
  const [state, setState] = useState<VoiceJournalState>('idle');
  const [transcript, setTranscript] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [supported, setSupported] = useState(false);
  const [isLateNight, setIsLateNight] = useState(true);
  const transcriptRef = useRef('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setSupported(
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    );
  }, []);

  useEffect(() => {
    const check = () => {
      const h = new Date().getHours();
      setIsLateNight(h >= 22 || h < 6);
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  const speakTranscript = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.9;
    utter.pitch = 1;
    utter.onend = () => {
      // After speaking, user can confirm or re-record via UI
    };
    window.speechSynthesis.speak(utter);
  }, []);

  const saveEntry = useCallback(async (text: string) => {
    if (!text.trim()) { setState('idle'); return; }
    setState('saving');
    try {
      let content = text;
      if (user) {
        const passphrase = getOrSetPassphrase();
        if (!passphrase) {
          setState('error');
          setTimeout(() => setState('idle'), 2000);
          return;
        }
        const { encrypt } = await import('@/lib/encryption');
        content = await encrypt(text, passphrase);
      }
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers,
        body: JSON.stringify({ encryptedContent: content }),
      });
      if (!res.ok) throw new Error('Save failed');
      setState('done');
      setTimeout(() => { setState('idle'); setTranscript(''); setExpanded(false); }, 2500);
    } catch {
      setState('error');
      setTimeout(() => setState('idle'), 2000);
    }
  }, [user, session]);

  const startListening = useCallback(() => {
    if (!supported || typeof window === 'undefined') return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => setState('listening');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      let full = '';
      for (let i = 0; i < e.results.length; i++) full += e.results[i][0].transcript;
      setTranscript(full);
      transcriptRef.current = full;
    };
    rec.onend = () => {
      if (transcriptRef.current.trim()) {
        setState('confirming');
        speakTranscript(transcriptRef.current);
      } else {
        setState('idle');
      }
    };
    rec.onerror = () => { setState('error'); setTimeout(() => setState('idle'), 2000); };
    recognitionRef.current = rec;
    rec.start();
  }, [supported, speakTranscript]);

  const stopAndConfirm = () => recognitionRef.current?.stop();

  const confirmSave = () => saveEntry(transcriptRef.current);

  const cancelAndReset = () => {
    window.speechSynthesis?.cancel();
    setState('idle');
    setTranscript('');
  };

  if (!supported) return null;

  const getIcon = () => {
    if (state === 'listening') return '⏹️';
    if (state === 'confirming') return '🔊';
    if (state === 'saving') return '💾';
    if (state === 'done') return '✨';
    if (state === 'error') return '⚠️';
    return isLateNight ? '🌙' : '📓';
  };

  const getLabel = () => {
    if (state === 'listening') return 'Tap to finish';
    if (state === 'confirming') return 'Confirm?';
    if (state === 'saving') return 'Saving...';
    if (state === 'done') return 'Saved ✨';
    if (state === 'error') return 'Try again';
    return isLateNight ? '3AM Journal' : 'Voice Journal';
  };

  const getBtnStyle = () => {
    if (state === 'listening') return 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.7)] animate-pulse';
    if (state === 'confirming') return 'bg-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.7)]';
    if (state === 'done') return 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.7)]';
    if (state === 'saving') return 'bg-yellow-500/70';
    return 'bg-gradient-to-br from-ryvynn-cyan to-ryvynn-purple shadow-[0_0_25px_rgba(139,92,246,0.5)] hover:scale-105';
  };

  return (
    <div
      className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-2"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {expanded && state === 'listening' && transcript && (
        <div className="bg-gray-900 border border-ryvynn-purple rounded-2xl px-4 py-3 max-w-[220px] text-sm text-gray-200 shadow-xl">
          <p className="text-xs text-ryvynn-purple font-bold mb-1">🎙️ Hearing you...</p>
          <p className="line-clamp-4">{transcript}</p>
        </div>
      )}

      {expanded && state === 'confirming' && transcript && (
        <div className="bg-gray-900 border border-amber-500/60 rounded-2xl px-4 py-3 max-w-[240px] text-sm shadow-xl">
          <p className="text-xs text-amber-400 font-bold mb-1">🔊 Playing back...</p>
          <p className="text-gray-200 text-xs line-clamp-3 mb-2">{transcript}</p>
          <div className="flex gap-2">
            <button
              onClick={confirmSave}
              className="flex-1 py-1.5 bg-green-600 rounded-lg text-white text-xs font-bold"
            >
              Save
            </button>
            <button
              onClick={cancelAndReset}
              className="flex-1 py-1.5 bg-gray-700 rounded-lg text-white text-xs"
            >
              Redo
            </button>
          </div>
        </div>
      )}

      {expanded && state === 'idle' && (
        <div className="bg-gray-900 border border-ryvynn-cyan/40 rounded-2xl px-4 py-3 max-w-[200px] text-sm shadow-xl">
          <p className="text-xs text-ryvynn-cyan font-bold mb-1">
            {isLateNight ? "🌙 Can't sleep?" : '📓 Quick Journal'}
          </p>
          <p className="text-gray-300 text-xs">Tap mic, speak freely. Playback confirms before encrypted save.</p>
          <button
            onClick={startListening}
            className="mt-2 w-full py-1.5 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-lg text-white text-xs font-bold hover:opacity-90 transition-all"
          >
            Start Speaking
          </button>
        </div>
      )}

      <button
        onClick={
          state === 'listening'
            ? stopAndConfirm
            : state === 'confirming'
            ? confirmSave
            : () => setExpanded(e => !e)
        }
        className={`w-14 h-14 rounded-full text-2xl font-bold text-white transition-all duration-200 flex items-center justify-center ${getBtnStyle()}`}
        title={getLabel()}
      >
        {getIcon()}
      </button>

      <span className="text-xs text-gray-500 text-right">{getLabel()}</span>
    </div>
  );
}
