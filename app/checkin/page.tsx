'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CHECKIN_KEY = 'nxx-private-checkins-encrypted';

interface CheckinEntry {
  id: string;
  date: string;
  mood: number; // 1-5
  note: string;
  intention: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted check-ins.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCheckinPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CheckinEntry[]>([]);
  const [mood, setMood] = useState(3);
  const [note, setNote] = useState('');
  const [intention, setIntention] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const loadEntries = async () => {
      try {
        const encrypted = localStorage.getItem(CHECKIN_KEY);
        if (!encrypted) {
          setLoading(false);
          return;
        }
        const passphrase = getOrSetPassphrase();
        if (!passphrase) {
          setMessage('Passphrase required to load your check-ins.');
          setLoading(false);
          return;
        }
        const decrypted = await decrypt(encrypted, passphrase);
        const parsed = JSON.parse(decrypted) as CheckinEntry[];
        setEntries(Array.isArray(parsed) ? parsed.sort((a, b) => b.date.localeCompare(a.date)) : []);
      } catch (err) {
        console.error('Failed to load check-ins', err);
        setMessage('Unable to decrypt existing check-ins. You may start fresh.');
      } finally {
        setLoading(false);
      }
    };
    loadEntries();
  }, [user]);

  const handleSave = async () => {
    if (!user || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('A passphrase is required to encrypt and save.');
        setSaving(false);
        return;
      }
      const newEntry: CheckinEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        mood,
        note: note.trim(),
        intention: intention.trim(),
      };
      const updated = [newEntry, ...entries].slice(0, 90); // keep last ~3 months
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(CHECKIN_KEY, encrypted);
      setEntries(updated);
      setNote('');
      setIntention('');
      setMood(3);
      setMessage('Check-in saved privately on this device.');
    } catch (err) {
      console.error('Save failed', err);
      setMessage('Unable to encrypt and save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    if (!confirm('Permanently delete all private check-ins from this device? This cannot be undone.')) return;
    localStorage.removeItem(CHECKIN_KEY);
    setEntries([]);
    setMessage('All check-ins cleared from this device.');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private sanctuary…</p>
      </div>
    );
  }

  if (!user) return null;

  const moodLabels = ['Very Low', 'Low', 'Neutral', 'Good', 'Very Good'];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-ryvynn-cyan hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Private Daily Check-in
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            A quiet anchor for your day. Mood, note, and intention — encrypted only on this device. Nothing leaves your browser.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="font-semibold mb-4">Today's Anchor</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">Mood</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMood(v)}
                  className={`flex-1 py-2 rounded-lg border text-sm transition-all ${
                    mood === v
                      ? 'border-ryvynn-cyan bg-ryvynn-cyan/10 text-white'
                      : 'border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1 text-center">{moodLabels[mood - 1]}</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="How are you really doing?"
              className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-cyan outline-none resize-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-1">Intention (optional)</label>
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="One gentle intention for today"
              className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-cyan outline-none"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {saving ? 'Encrypting…' : 'Save Private Check-in'}
          </button>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <h2 className="font-semibold">Recent Anchors</h2>
          {entries.length > 0 && (
            <button
              onClick={handleClear}
              className="text-xs text-red-400 hover:text-red-300"
            >
              Clear all
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">No check-ins yet. Your first anchor is waiting.</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{new Date(entry.date).toLocaleString()}</span>
                  <span>Mood: {entry.mood}/5</span>
                </div>
                {entry.note && <p className="text-gray-300 mt-1">{entry.note}</p>}
                {entry.intention && (
                  <p className="text-ryvynn-cyan mt-1 text-xs">Intention: {entry.intention}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
