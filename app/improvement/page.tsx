'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { encrypt, decrypt } from '@/lib/encryption';

interface ImprovementEntry {
  id: string;
  encrypted_content: string;
  created_at: string;
  updated_at: string;
}

const PASSPHRASE_KEY = 'nxx-private-passphrase';

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your improvement log encryption.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim().length >= 8) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function ImprovementPage() {
  const { user, session, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<ImprovementEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [newEntry, setNewEntry] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<ImprovementEntry | null>(null);
  const [decryptedContent, setDecryptedContent] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && session) loadEntries();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, session]);

  const getAuthHeaders = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
    return headers;
  };

  const loadEntries = async () => {
    if (!user || !session) return;
    try {
      const res = await fetch('/api/improvement', {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setEntries(data.entries || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    if (!newEntry.trim() || !user || !session || writing) return;
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      alert('A passphrase is required to encrypt your entry. It stays only on this device.');
      return;
    }
    setWriting(true);
    try {
      const encrypted = await encrypt(newEntry, passphrase);
      const res = await fetch('/api/improvement', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ encryptedContent: encrypted }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setNewEntry('');
      setEntries(prev => [{
        id: Date.now().toString(),
        encrypted_content: encrypted,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, ...prev]);
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).ryvynnNotify?.(`✨ Improvement logged! +${data.tokensEarned || 1} 🔥 Soul Tokens earned.`);
      }
    } catch (e) { console.error(e); }
    finally { setWriting(false); }
  };

  const handleViewEntry = async (entry: ImprovementEntry) => {
    if (!user) return;
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setDecryptedContent('Passphrase required to decrypt.');
      setSelectedEntry(entry);
      return;
    }
    try {
      const decrypted = await decrypt(entry.encrypted_content, passphrase);
      setDecryptedContent(decrypted);
      setSelectedEntry(entry);
    } catch {
      setDecryptedContent('Unable to decrypt entry. Check your passphrase.');
      setSelectedEntry(entry);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">📈</div>
          <p className="text-gray-400">Loading Improvement Log...</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-2">
            📈 Improvement Log
          </h1>
          <p className="text-gray-400">Track your progress privately. Encrypted on-device. Nothing saved on the server in plaintext.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-cyan rounded-2xl p-6 shadow-[0_0_30px_rgba(0,217,255,0.2)]">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-4">
                <span>✍️</span> Log an Improvement
              </h2>

              <textarea
                value={newEntry}
                onChange={e => setNewEntry(e.target.value)}
                placeholder="What progress have you made today? What insight or win would you like to record?"
                rows={12}
                className="w-full bg-black border-2 border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-ryvynn-cyan resize-none mb-4"
                disabled={writing}
              />

              <button
                onClick={handleSave}
                disabled={writing || !newEntry.trim()}
                className="w-full py-4 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-[0_0_20px_rgba(0,217,255,0.3)]"
              >
                {writing ? 'Encrypting...' : 'Save Entry (+1 🔥)'}
              </button>

              <div className="mt-4 p-3 bg-ryvynn-cyan/10 border border-ryvynn-cyan/30 rounded-lg">
                <p className="text-xs text-gray-400 flex items-center gap-2">
                  <span>🔒</span><span>Encrypted with your device-only passphrase. Server never receives the key.</span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-gray-800 rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span>📚</span> Past Entries ({entries.length})
              </h2>
              {entries.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No entries yet.</p>
                  <p className="text-sm mt-2">Start logging your improvements above.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {entries.map(entry => (
                    <button
                      key={entry.id}
                      onClick={() => handleViewEntry(entry)}
                      className="w-full text-left p-4 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-ryvynn-cyan transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-white">
                          {new Date(entry.created_at).toLocaleDateString()} {new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="text-xs text-gray-500">🔒 Encrypted</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {selectedEntry && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-cyan rounded-2xl max-w-2xl w-full p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white">{new Date(selectedEntry.created_at).toLocaleDateString()}</h3>
                  <p className="text-xs text-gray-500">{new Date(selectedEntry.created_at).toLocaleTimeString()}</p>
                </div>
                <button onClick={() => { setSelectedEntry(null); setDecryptedContent(''); }} className="text-gray-400 hover:text-white text-2xl px-2">✕</button>
              </div>
              <div className="bg-black border border-gray-800 rounded-xl p-6 mb-6 max-h-[400px] overflow-y-auto">
                <p className="text-white whitespace-pre-wrap leading-relaxed">{decryptedContent}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigator.clipboard.writeText(decryptedContent)} className="flex-1 py-3 border-2 border-ryvynn-cyan rounded-xl text-ryvynn-cyan font-bold hover:bg-ryvynn-cyan/10 transition-all">
                  Copy
                </button>
                <button onClick={() => { setSelectedEntry(null); setDecryptedContent(''); }} className="flex-1 py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl text-white font-bold hover:scale-105 transition-all">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-900/30 border border-gray-800 rounded-xl">
          <h3 className="font-bold text-ryvynn-cyan mb-2">Privacy Notes</h3>
          <ul className="text-sm text-gray-400 space-y-1">
            <li>• Device-only passphrase encryption (AES-256-GCM + PBKDF2)</li>
            <li>• Server never receives or stores your encryption key</li>
            <li>• Passphrase lives only in this browser's localStorage</li>
            <li>• Aligns with NxX privacy-first principles: nothing saved in plaintext</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
