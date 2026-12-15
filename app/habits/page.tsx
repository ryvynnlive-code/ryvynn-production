'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const HABITS_KEY = 'nxx-private-habits-encrypted';

interface Habit {
  id: string;
  title: string;
  category: string;
  frequency: string;
  whyItHelps: string;
  status: 'active' | 'paused';
  notes: string;
  dateAdded: string;
}

interface PracticeEntry {
  id: string;
  habitTitle: string;
  date: string;
  note: string;
  feltAfter: string;
}

interface HabitsData {
  habits: Habit[];
  practice: PracticeEntry[];
}

const CATEGORIES = [
  'Morning Routine',
  'Evening Wind-down',
  'Movement & Body',
  'Nourishment',
  'Mindfulness',
  'Connection',
  'Sleep Support',
  'Healing Practices',
  'Other',
];

const FREQUENCY_OPTIONS = ['Daily', 'Most days', 'Weekdays', 'Weekends', 'As needed', 'Custom'];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Habits & Routines vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateHabitsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<HabitsData>({ habits: [], practice: [] });
  const [newHabit, setNewHabit] = useState({
    title: '',
    category: 'Morning Routine',
    frequency: 'Daily',
    whyItHelps: '',
    status: 'active' as const,
    notes: '',
  });
  const [practiceNote, setPracticeNote] = useState('');
  const [feltAfter, setFeltAfter] = useState('');
  const [selectedHabit, setSelectedHabit] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function load() {
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(HABITS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (parsed && Array.isArray(parsed.habits)) {
            setData(parsed);
          }
        }
      } catch (e) {
        setMessage('Could not decrypt existing data. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveData(updated: HabitsData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(HABITS_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addHabit() {
    if (!newHabit.title.trim()) return;
    const habit: Habit = {
      id: Date.now().toString(),
      title: newHabit.title.trim(),
      category: newHabit.category,
      frequency: newHabit.frequency,
      whyItHelps: newHabit.whyItHelps.trim(),
      status: newHabit.status,
      notes: newHabit.notes.trim(),
      dateAdded: new Date().toISOString().split('T')[0],
    };
    const updated = {
      ...data,
      habits: [habit, ...data.habits],
    };
    await saveData(updated);
    setNewHabit({
      title: '',
      category: 'Morning Routine',
      frequency: 'Daily',
      whyItHelps: '',
      status: 'active',
      notes: '',
    });
  }

  async function updateHabitStatus(id: string, status: Habit['status']) {
    const updated = {
      ...data,
      habits: data.habits.map(h => (h.id === id ? { ...h, status } : h)),
    };
    await saveData(updated);
  }

  async function logPractice() {
    if (!practiceNote.trim() && !feltAfter.trim()) return;
    const entry: PracticeEntry = {
      id: Date.now().toString(),
      habitTitle: selectedHabit || 'General practice',
      date: new Date().toISOString().split('T')[0],
      note: practiceNote.trim(),
      feltAfter: feltAfter.trim(),
    };
    const updated = {
      ...data,
      practice: [entry, ...data.practice].slice(0, 60),
    };
    await saveData(updated);
    setPracticeNote('');
    setFeltAfter('');
    setSelectedHabit('');
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  const activeHabits = data.habits.filter(h => h.status === 'active');
  const pausedHabits = data.habits.filter(h => h.status === 'paused');

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Habits & Routines Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private space for supportive routines and practices. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* Log practice */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-3">Note a practice or routine</h2>
          <select
            value={selectedHabit}
            onChange={e => setSelectedHabit(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          >
            <option value="">General or select a habit</option>
            {data.habits.map(h => (
              <option key={h.id} value={h.title}>{h.title}</option>
            ))}
          </select>
          <input
            placeholder="How it felt afterward (optional)"
            value={feltAfter}
            onChange={e => setFeltAfter(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          />
          <textarea
            placeholder="Optional note: what supported it, adjustments, or observations"
            value={practiceNote}
            onChange={e => setPracticeNote(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
          />
          <button
            onClick={logPractice}
            disabled={saving}
            className="mt-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Note'}
          </button>
        </div>

        {/* Add habit */}
        <div className="mt-6 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-3">Add a habit or routine</h2>
          <input
            placeholder="Title (required)"
            value={newHabit.title}
            onChange={e => setNewHabit({ ...newHabit, title: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          />
          <div className="grid grid-cols-2 gap-3 mb-3">
            <select
              value={newHabit.category}
              onChange={e => setNewHabit({ ...newHabit, category: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={newHabit.frequency}
              onChange={e => setNewHabit({ ...newHabit, frequency: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            >
              {FREQUENCY_OPTIONS.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <textarea
            placeholder="Why this helps or when it supports you"
            value={newHabit.whyItHelps}
            onChange={e => setNewHabit({ ...newHabit, whyItHelps: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16 mb-3"
          />
          <textarea
            placeholder="Additional notes (optional)"
            value={newHabit.notes}
            onChange={e => setNewHabit({ ...newHabit, notes: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16 mb-3"
          />
          <button
            onClick={addHabit}
            disabled={saving || !newHabit.title.trim()}
            className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Add Habit'}
          </button>
        </div>

        {/* Active habits */}
        {activeHabits.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">Active</h2>
            <div className="space-y-3">
              {activeHabits.map(h => (
                <div key={h.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-medium">{h.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{h.category} · {h.frequency}</p>
                    </div>
                    <select
                      value={h.status}
                      onChange={e => updateHabitStatus(h.id, e.target.value as Habit['status'])}
                      className="bg-black border border-gray-700 rounded px-2 py-1 text-xs"
                    >
                      <option value="active">active</option>
                      <option value="paused">paused</option>
                    </select>
                  </div>
                  {h.whyItHelps && <p className="text-sm text-ryvynn-cyan/80 mt-2">Supports: {h.whyItHelps}</p>}
                  {h.notes && <p className="text-xs text-gray-500 mt-1">{h.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Paused */}
        {pausedHabits.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-3 text-gray-400">Paused</h2>
            <div className="space-y-3 opacity-80">
              {pausedHabits.map(h => (
                <div key={h.id} className="bg-gray-900/30 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-medium">{h.title}</h3>
                      <p className="text-xs text-gray-500">{h.category} · {h.frequency}</p>
                    </div>
                    <select
                      value={h.status}
                      onChange={e => updateHabitStatus(h.id, e.target.value as Habit['status'])}
                      className="bg-black border border-gray-700 rounded px-2 py-1 text-xs"
                    >
                      <option value="active">active</option>
                      <option value="paused">paused</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent practice */}
        {data.practice.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">Recent practice notes</h2>
            <div className="space-y-2">
              {data.practice.slice(0, 12).map(p => (
                <div key={p.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-3 text-sm">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{p.habitTitle}</span>
                    <span>{p.date}</span>
                  </div>
                  {p.feltAfter && <p className="mt-1">{p.feltAfter}</p>}
                  {p.note && <p className="text-gray-400 mt-0.5">{p.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-gray-600 text-center mt-10">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </p>
      </div>
    </div>
  );
}
