'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const GRATITUDE_KEY = 'nxx-private-gratitude-encrypted';

interface GratitudeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  items: string[]; // 1–3 gratitude items
  win: string; // optional bright-day win or reflection
  createdAt: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted gratitude vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateGratitudePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [item1, setItem1] = useState('');
  const [item2, setItem2] = useState('');
  const [item3, setItem3] = useState('');
  const [win, setWin] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadEntries = async () => {
    try {
      const encrypted = localStorage.getItem(GRATITUDE_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your gratitude vault.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as GratitudeEntry[];
      setEntries(
        Array.isArray(parsed)
          ? parsed.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
          : []
      );
    } catch (err) {
      console.error(err);
      setMessage('Unable to decrypt gratitude vault. Check passphrase or data may be corrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadEntries();
  }, [user]);

  const saveEntries = async (updated: GratitudeEntry[]) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(GRATITUDE_KEY, encrypted);
      setEntries(
        updated.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      );
      return true;
    } catch (err) {
      console.error(err);
      setMessage('Failed to encrypt and save.');
      return false;
    }
  };

  const handleSave = async () => {
    const items = [item1, item2, item3].map(s => s.trim()).filter(Boolean);
    if (items.length === 0) {
      setMessage('Add at least one thing you are grateful for.');
      return;
    }
    setSaving(true);
    setMessage('');
    const today = new Date().toISOString().slice(0, 10);
    const newEntry: GratitudeEntry = {
      id: crypto.randomUUID(),
      date: today,
      items,
      win: win.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newEntry, ...entries];
    const ok = await saveEntries(updated);
    if (ok) {
      setItem1('');
      setItem2('');
      setItem3('');
      setWin('');
      setMessage('Gratitude entry saved privately on this device.');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
    setMessage('Entry deleted.');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading private gratitude vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline">
            ← Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Gratitude & Wins</h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 mb-6 text-sm">
          Private device-only log of gratitude and bright moments. Encrypted with your passphrase. Nothing leaves this device.
        </p>

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-ryvynn-cyan rounded text-sm">
            {message}
          </div>
        )}

        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Today's Entry</h2>
          <div className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="I am grateful for..."
              value={item1}
              onChange={e => setItem1(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              maxLength={300}
            />
            <input
              type="text"
              placeholder="Also grateful for... (optional)"
              value={item2}
              onChange={e => setItem2(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              maxLength={300}
            />
            <input
              type="text"
              placeholder="And... (optional)"
              value={item3}
              onChange={e => setItem3(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              maxLength={300}
            />
            <textarea
              placeholder="A win, bright moment, or reflection (optional)"
              value={win}
              onChange={e => setWin(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white h-24"
              maxLength={1000}
            />
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !item1.trim()}
            className="bg-ryvynn-purple hover:bg-ryvynn-purple/80 disabled:opacity-50 px-6 py-2 rounded font-medium"
          >
            {saving ? 'Saving...' : 'Save Entry'}
          </button>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Capture something you are grateful for — it stays only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map(entry => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm text-ryvynn-cyan font-medium">{entry.date}</span>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="text-red-400 text-sm hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                  <ul className="list-disc list-inside space-y-1 mb-2">
                    {entry.items.map((item, i) => (
                      <li key={i} className="text-gray-200">{item}</li>
                    ))}
                  </ul>
                  {entry.win && (
                    <p className="text-gray-300 italic text-sm border-t border-gray-800 pt-2 mt-2">
                      {entry.win}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
