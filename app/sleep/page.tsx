'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SLEEP_KEY = 'nxx-private-sleep-encrypted';

interface SleepEntry {
  id: string;
  nightOf: string; // YYYY-MM-DD
  bedtime: string; // HH:MM
  wakeTime: string; // HH:MM
  quality: number; // 1-5
  notes: string;
  windDown: string;
  interruptions: string;
  date: string; // ISO timestamp of entry
}

interface SleepData {
  entries: SleepEntry[];
  windDownRoutines: string[]; // personal list of helpful practices
}

const SUGGESTED_WIND_DOWN = [
  'Dim lights 60 minutes before bed',
  'No screens 30 minutes before bed',
  'Gentle stretching or progressive muscle relaxation',
  'Reading a physical book',
  'Warm shower or bath',
  'Journaling or gratitude note',
  'Consistent bedtime routine',
  'Cool, dark, quiet room',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Sleep & Rest vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

function calculateDuration(bedtime: string, wakeTime: string): string {
  if (!bedtime || !wakeTime) return '—';
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  let bedMinutes = bh * 60 + bm;
  let wakeMinutes = wh * 60 + wm;
  if (wakeMinutes <= bedMinutes) wakeMinutes += 24 * 60;
  const total = wakeMinutes - bedMinutes;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${hours}h ${mins}m`;
}

export default function PrivateSleepPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<SleepData>({ entries: [], windDownRoutines: [] });
  const [newEntry, setNewEntry] = useState({
    nightOf: new Date().toISOString().slice(0, 10),
    bedtime: '22:30',
    wakeTime: '07:00',
    quality: 3,
    notes: '',
    windDown: '',
    interruptions: '',
  });
  const [newRoutine, setNewRoutine] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function load() {
      const pass = getOrSetPassphrase();
      if (!pass) {
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(SLEEP_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted) as SleepData;
            setData({
              entries: parsed.entries || [],
              windDownRoutines: parsed.windDownRoutines || [],
            });
          }
        }
      } catch (e) {
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    if (user) load();
  }, [user]);

  async function saveData(updated: SleepData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SLEEP_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 2000);
    } catch (e) {
      setMessage('Save failed.');
    }
    setSaving(false);
  }

  function addEntry() {
    if (!newEntry.nightOf) return;
    const entry: SleepEntry = {
      id: crypto.randomUUID(),
      nightOf: newEntry.nightOf,
      bedtime: newEntry.bedtime,
      wakeTime: newEntry.wakeTime,
      quality: newEntry.quality,
      notes: newEntry.notes.trim(),
      windDown: newEntry.windDown.trim(),
      interruptions: newEntry.interruptions.trim(),
      date: new Date().toISOString(),
    };
    saveData({ ...data, entries: [entry, ...data.entries] });
    setNewEntry({
      nightOf: new Date().toISOString().slice(0, 10),
      bedtime: '22:30',
      wakeTime: '07:00',
      quality: 3,
      notes: '',
      windDown: '',
      interruptions: '',
    });
  }

  function addRoutine() {
    if (!newRoutine.trim()) return;
    saveData({ ...data, windDownRoutines: [newRoutine.trim(), ...data.windDownRoutines] });
    setNewRoutine('');
  }

  function deleteEntry(id: string) {
    saveData({ ...data, entries: data.entries.filter((e) => e.id !== id) });
  }

  function deleteRoutine(index: number) {
    const updated = data.windDownRoutines.filter((_, i) => i !== index);
    saveData({ ...data, windDownRoutines: updated });
  }

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading your private vault...</div>;
  }

  if (!user) return null;

  const recent = data.entries.slice(0, 14);
  const avgQuality = recent.length
    ? (recent.reduce((sum, e) => sum + e.quality, 0) / recent.length).toFixed(1)
    : '—';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-indigo-400 hover:text-indigo-300 text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-light mt-2">Sleep & Rest Vault</h1>
          <p className="text-slate-400 mt-1">
            A private space to notice sleep patterns and support rest. Everything stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="my-4 p-3 rounded bg-indigo-950/50 border border-indigo-800 text-sm">{message}</div>
        )}

        {/* Quick Stats */}
        <section className="mb-8 p-4 rounded-lg bg-slate-900/50 border border-slate-800">
          <h2 className="text-lg font-medium mb-2">Recent Rest</h2>
          <p className="text-sm text-slate-400">
            Average quality (last {recent.length} nights): <span className="text-white">{avgQuality}/5</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Sleep quality and duration are for personal awareness only.</p>
        </section>

        {/* Add Entry */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Log a Night</h2>
          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400">Night of</label>
                <input
                  type="date"
                  value={newEntry.nightOf}
                  onChange={(e) => setNewEntry({ ...newEntry, nightOf: e.target.value })}
                  className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Quality (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newEntry.quality}
                  onChange={(e) => setNewEntry({ ...newEntry, quality: Number(e.target.value) })}
                  className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400">Bedtime</label>
                <input
                  type="time"
                  value={newEntry.bedtime}
                  onChange={(e) => setNewEntry({ ...newEntry, bedtime: e.target.value })}
                  className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Wake time</label>
                <input
                  type="time"
                  value={newEntry.wakeTime}
                  onChange={(e) => setNewEntry({ ...newEntry, wakeTime: e.target.value })}
                  className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
                />
              </div>
            </div>
            <textarea
              value={newEntry.windDown}
              onChange={(e) => setNewEntry({ ...newEntry, windDown: e.target.value })}
              placeholder="What helped you wind down?"
              className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <textarea
              value={newEntry.interruptions}
              onChange={(e) => setNewEntry({ ...newEntry, interruptions: e.target.value })}
              placeholder="Any interruptions or notes on sleep?"
              className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <textarea
              value={newEntry.notes}
              onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
              placeholder="Additional notes (mood, dreams, etc.)"
              className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <button
              onClick={addEntry}
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Night Privately'}
            </button>
          </div>
        </section>

        {/* Wind-down Routines */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Personal Wind-Down Practices</h2>
          <div className="flex gap-2 mb-3">
            <input
              value={newRoutine}
              onChange={(e) => setNewRoutine(e.target.value)}
              placeholder="Add a practice that helps you rest"
              className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
            />
            <button
              onClick={addRoutine}
              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm"
            >
              Add
            </button>
          </div>
          <div className="mb-3">
            <p className="text-xs text-slate-500 mb-1">Suggestions (click to add):</p>
            <div className="flex flex-wrap gap-1">
              {SUGGESTED_WIND_DOWN.map((s) => (
                <button
                  key={s}
                  onClick={() => setNewRoutine(s)}
                  className="text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <ul className="space-y-1">
            {data.windDownRoutines.map((r, i) => (
              <li key={i} className="flex justify-between items-center text-sm p-2 bg-slate-900/40 rounded">
                <span>{r}</span>
                <button onClick={() => deleteRoutine(i)} className="text-red-400 text-xs">Remove</button>
              </li>
            ))}
          </ul>
        </section>

        {/* Recent Entries */}
        <section>
          <h2 className="text-xl font-medium mb-3">Recent Nights</h2>
          {data.entries.length === 0 ? (
            <p className="text-slate-500 text-sm">No entries yet. Logging is optional and private.</p>
          ) : (
            <div className="space-y-3">
              {data.entries.map((e) => (
                <div key={e.id} className="p-3 rounded bg-slate-900/40 border border-slate-800 text-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium">{e.nightOf}</span>
                      <span className="ml-2 text-slate-400">
                        {e.bedtime} → {e.wakeTime} ({calculateDuration(e.bedtime, e.wakeTime)})
                      </span>
                      <span className="ml-2">Quality: {e.quality}/5</span>
                    </div>
                    <button onClick={() => deleteEntry(e.id)} className="text-red-400 text-xs">Delete</button>
                  </div>
                  {e.windDown && <p className="mt-1 text-slate-300">Wind-down: {e.windDown}</p>}
                  {e.interruptions && <p className="mt-1 text-slate-400">Interruptions: {e.interruptions}</p>}
                  {e.notes && <p className="mt-1 text-slate-300">{e.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
