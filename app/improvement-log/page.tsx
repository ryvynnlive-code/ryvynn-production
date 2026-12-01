'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { encrypt, decrypt } from '@/lib/encryption';

interface LogEntry {
  id: string;
  encrypted_content: string;
  category: string;
  rating: number | null;
  created_at: string;
}

export default function ImprovementLogPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [rating, setRating] = useState(5);
  const [selected, setSelected] = useState<LogEntry | null>(null);
  const [decrypted, setDecrypted] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/');
  }, [user, authLoading, router]);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/improvement-log?userId=${user.id}`);
      const data = await res.json();
      setEntries(data.entries || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { if (user) load(); }, [user, load]);

  const save = async () => {
    if (!content.trim() || !user) return;
    setWriting(true);
    try {
      const key = `ryvynn-improvement-${user.id}`;
      const encrypted = await encrypt(content, key);
      const res = await fetch('/api/improvement-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, encryptedContent: encrypted, category, rating }),
      });
      if (!res.ok) throw new Error('Save failed');
      setContent('');
      setRating(5);
      load();
    } catch (e) { console.error(e); alert('Failed to save'); }
    finally { setWriting(false); }
  };

  const open = async (entry: LogEntry) => {
    if (!user) return;
    try {
      const key = `ryvynn-improvement-${user.id}`;
      const plain = await decrypt(entry.encrypted_content, key);
      setDecrypted(plain);
      setSelected(entry);
    } catch { alert('Could not decrypt'); }
  };

  if (authLoading || loading) {
    return <main className="min-h-screen flex items-center justify-center"><div className="text-6xl animate-pulse">📈</div></main>;
  }

  return (
    <main className="min-h-screen p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-ryvynn-cyan mb-2">Improvement Log</h1>
      <p className="text-gray-400 mb-6">Track your progress. Everything is encrypted and yours alone.</p>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8">
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="What improved today? What did you notice? What are you proud of?"
          className="w-full h-32 bg-black border border-gray-700 rounded-xl p-4 text-white resize-none focus:border-ryvynn-cyan outline-none"
        />
        <div className="flex gap-4 mt-4 flex-wrap">
          <select value={category} onChange={e => setCategory(e.target.value)} className="bg-black border border-gray-700 rounded-xl px-4 py-2 text-white">
            <option value="general">General</option>
            <option value="mindset">Mindset</option>
            <option value="habits">Habits</option>
            <option value="relationships">Relationships</option>
            <option value="health">Health</option>
            <option value="recovery">Recovery</option>
          </select>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Feeling:</span>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setRating(n)} className={`w-8 h-8 rounded-full ${rating >= n ? 'bg-ryvynn-cyan' : 'bg-gray-700'}`}>{n}</button>
            ))}
          </div>
          <button onClick={save} disabled={writing || !content.trim()} className="ml-auto px-6 py-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold disabled:opacity-50">
            {writing ? 'Saving…' : 'Log Improvement'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {entries.map(entry => (
          <button key={entry.id} onClick={() => open(entry)} className="w-full text-left p-4 bg-gray-900/30 border border-gray-800 rounded-xl hover:border-ryvynn-cyan transition">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span className="capitalize">{entry.category}</span>
              <span>{new Date(entry.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex gap-1">{[1,2,3,4,5].map(n => <span key={n} className={entry.rating && entry.rating >= n ? 'text-ryvynn-cyan' : 'text-gray-600'}>●</span>)}</div>
          </button>
        ))}
        {entries.length === 0 && <p className="text-gray-500 text-center py-8">No entries yet. Start logging your progress.</p>}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={() => setSelected(null)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between mb-4">
              <h3 className="font-bold capitalize">{selected.category}</h3>
              <button onClick={() => setSelected(null)} className="text-2xl">✕</button>
            </div>
            <p className="whitespace-pre-wrap text-white leading-relaxed">{decrypted}</p>
            <p className="text-xs text-gray-500 mt-4">{new Date(selected.created_at).toLocaleString()}</p>
          </div>
        </div>
      )}
    </main>
  );
}
