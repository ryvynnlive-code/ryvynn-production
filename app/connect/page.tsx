'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface ConnectMessage {
  id: string;
  message: string;
  created_at: string;
  expires_at: string;
}

export default function ConnectPage() {
  const { user, session } = useAuth();
  const [messages, setMessages] = useState<ConnectMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch('/api/connect');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      setError('Unable to load the space right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 30000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  const handlePost = async () => {
    if (!input.trim() || posting) return;
    if (!user || !session) {
      setError('Please sign in to share your presence. The space remains anonymous.');
      return;
    }

    setPosting(true);
    setError('');

    try {
      const res = await fetch('/api/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ message: input.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed');
      }

      setInput('');
      await loadMessages();
    } catch (e: any) {
      setError(e.message || 'Unable to share at this time.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <main className="min-h-screen py-12 px-6 bg-[#050510]">
      <div className="max-w-3xl mx-auto">
        <header className="mb-10 text-center">
          <p className="text-xs tracking-[0.2em] text-[#8B5CF6] uppercase mb-3">NxX Community</p>
          <h1 className="text-3xl md:text-4xl font-light text-slate-100 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>
            You are not alone here.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xl mx-auto">
            A quiet, ephemeral space for presence. Share a short note if you wish. Nothing is tracked, nothing is stored permanently, and every message expires automatically.
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-800/50 rounded-xl text-red-200 text-sm">
            {error}
          </div>
        )}

        <section className="mb-10">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
            <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Share your presence (optional)</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 180))}
              placeholder="I'm here. You're not alone tonight."
              className="w-full bg-transparent border border-slate-700 rounded-xl p-4 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#8B5CF6] resize-none"
              rows={3}
              maxLength={180}
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-slate-500">{input.length}/180 · expires in 45 min</span>
              <button
                onClick={handlePost}
                disabled={posting || !input.trim()}
                className="px-5 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#00D9FF] text-white text-sm rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {posting ? 'Sharing…' : 'Share presence'}
              </button>
            </div>
            {!user && (
              <p className="text-xs text-slate-500 mt-3">
                Sign in required to post. Viewing remains open. <Link href="/login" className="text-[#00D9FF] underline">Sign in</Link>
              </p>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-sm tracking-widest text-slate-500 uppercase mb-4">Currently present</h2>
          {loading ? (
            <p className="text-slate-500 text-sm">Loading the space…</p>
          ) : messages.length === 0 ? (
            <p className="text-slate-500 text-sm italic">The space is quiet right now. Your presence would be welcome.</p>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="bg-slate-900/30 border border-slate-800/70 rounded-xl p-4">
                  <p className="text-slate-200 text-sm leading-relaxed">{m.message}</p>
                  <p className="text-xs text-slate-600 mt-2">
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 text-center text-xs text-slate-600">
          <p>No accounts linked. No history retained beyond the automatic expiry window.</p>
          <p className="mt-2">If you are in crisis, please use the Guardian or call 988.</p>
          <Link href="/" className="inline-block mt-4 text-slate-500 hover:text-slate-300">Return to sanctuary</Link>
        </footer>
      </div>
    </main>
  );
}
