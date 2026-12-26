'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const GOALS_KEY = 'nxx-private-goals-encrypted';

interface Goal {
  id: string;
  title: string;
  category: string;
  description: string;
  whyItMatters: string;
  status: 'active' | 'completed' | 'paused';
  targetDate: string;
  notes: string;
  dateAdded: string;
}

interface ProgressEntry {
  id: string;
  goalTitle: string;
  date: string;
  note: string;
  feltProgress: string;
}

interface GoalsData {
  goals: Goal[];
  progress: ProgressEntry[];
}

const CATEGORIES = [
  'Healing & Recovery',
  'Emotional Wellbeing',
  'Relationships',
  'Self-Care',
  'Purpose & Values',
  'Physical Health',
  'Creativity',
  'Daily Life',
  'Other',
];

const STATUS_OPTIONS = ['active', 'completed', 'paused'] as const;

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Goals & Intentions vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateGoalsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<GoalsData>({ goals: [], progress: [] });
  const [newGoal, setNewGoal] = useState<Omit<Goal, 'id' | 'dateAdded'>>({
    title: '',
    category: 'Healing & Recovery',
    description: '',
    whyItMatters: '',
    status: 'active',
    targetDate: '',
    notes: '',
  });
  const [progressNote, setProgressNote] = useState('');
  const [feltProgress, setFeltProgress] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    const pass = getOrSetPassphrase();
    if (!pass) {
      setLoading(false);
      return;
    }
    try {
      const stored = localStorage.getItem(GOALS_KEY);
      if (stored) {
        const decrypted = await decrypt(stored, pass);
        const parsed = JSON.parse(decrypted);
        if (parsed && Array.isArray(parsed.goals)) {
          setData(parsed);
        }
      }
    } catch (e) {
      setMessage('Could not decrypt existing data. Check your passphrase.');
    }
    setLoading(false);
  }

  async function saveData(updated: GoalsData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(GOALS_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addGoal() {
    if (!newGoal.title.trim()) return;
    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title.trim(),
      category: newGoal.category,
      description: newGoal.description.trim(),
      whyItMatters: newGoal.whyItMatters.trim(),
      status: newGoal.status,
      targetDate: newGoal.targetDate,
      notes: newGoal.notes.trim(),
      dateAdded: new Date().toISOString().split('T')[0],
    };
    const updated = {
      ...data,
      goals: [goal, ...data.goals],
    };
    await saveData(updated);
    setNewGoal({
      title: '',
      category: 'Healing & Recovery',
      description: '',
      whyItMatters: '',
      status: 'active',
      targetDate: '',
      notes: '',
    });
  }

  async function updateGoalStatus(id: string, status: Goal['status']) {
    const updated = {
      ...data,
      goals: data.goals.map(g => (g.id === id ? { ...g, status } : g)),
    };
    await saveData(updated);
  }

  async function logProgress() {
    if (!progressNote.trim() && !feltProgress.trim()) return;
    const entry: ProgressEntry = {
      id: Date.now().toString(),
      goalTitle: selectedGoal || 'General intention',
      date: new Date().toISOString().split('T')[0],
      note: progressNote.trim(),
      feltProgress: feltProgress.trim(),
    };
    const updated = {
      ...data,
      progress: [entry, ...data.progress].slice(0, 50),
    };
    await saveData(updated);
    setProgressNote('');
    setFeltProgress('');
    setSelectedGoal('');
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  const activeGoals = data.goals.filter(g => g.status === 'active');
  const otherGoals = data.goals.filter(g => g.status !== 'active');

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Goals & Intentions Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private space for what you are moving toward. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* Log progress */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-3">Note progress or intention</h2>
          <select
            value={selectedGoal}
            onChange={e => setSelectedGoal(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          >
            <option value="">General or select a goal</option>
            {data.goals.map(g => (
              <option key={g.id} value={g.title}>{g.title}</option>
            ))}
          </select>
          <input
            placeholder="How it felt or small step taken (optional)"
            value={feltProgress}
            onChange={e => setFeltProgress(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          />
          <textarea
            placeholder="Optional reflection"
            value={progressNote}
            onChange={e => setProgressNote(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
          />
          <button
            onClick={logProgress}
            disabled={saving}
            className="mt-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Note'}
          </button>
        </div>

        {/* Add goal */}
        <div className="mt-6 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-3">Add a goal or intention</h2>
          <input
            placeholder="Title (required)"
            value={newGoal.title}
            onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          />
          <select
            value={newGoal.category}
            onChange={e => setNewGoal({ ...newGoal, category: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <textarea
            placeholder="Description or what success looks like"
            value={newGoal.description}
            onChange={e => setNewGoal({ ...newGoal, description: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16 mb-3"
          />
          <textarea
            placeholder="Why this matters to you"
            value={newGoal.whyItMatters}
            onChange={e => setNewGoal({ ...newGoal, whyItMatters: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16 mb-3"
          />
          <div className="grid grid-cols-2 gap-3 mb-3">
            <select
              value={newGoal.status}
              onChange={e => setNewGoal({ ...newGoal, status: e.target.value as Goal['status'] })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <input
              type="date"
              value={newGoal.targetDate}
              onChange={e => setNewGoal({ ...newGoal, targetDate: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
          </div>
          <textarea
            placeholder="Additional notes"
            value={newGoal.notes}
            onChange={e => setNewGoal({ ...newGoal, notes: e.target.value })}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16 mb-3"
          />
          <button
            onClick={addGoal}
            disabled={saving || !newGoal.title.trim()}
            className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Add Goal'}
          </button>
        </div>

        {/* Active goals */}
        {activeGoals.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">Active</h2>
            <div className="space-y-3">
              {activeGoals.map(g => (
                <div key={g.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-medium">{g.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{g.category}{g.targetDate ? ` · Target ${g.targetDate}` : ''}</p>
                    </div>
                    <select
                      value={g.status}
                      onChange={e => updateGoalStatus(g.id, e.target.value as Goal['status'])}
                      className="bg-black border border-gray-700 rounded px-2 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  {g.description && <p className="text-sm text-gray-300 mt-2">{g.description}</p>}
                  {g.whyItMatters && <p className="text-sm text-ryvynn-cyan/80 mt-1">Why: {g.whyItMatters}</p>}
                  {g.notes && <p className="text-xs text-gray-500 mt-1">{g.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other goals */}
        {otherGoals.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-3 text-gray-400">Completed & Paused</h2>
            <div className="space-y-3 opacity-80">
              {otherGoals.map(g => (
                <div key={g.id} className="bg-gray-900/30 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-medium">{g.title}</h3>
                      <p className="text-xs text-gray-500">{g.category} · {g.status}</p>
                    </div>
                    <select
                      value={g.status}
                      onChange={e => updateGoalStatus(g.id, e.target.value as Goal['status'])}
                      className="bg-black border border-gray-700 rounded px-2 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent progress */}
        {data.progress.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">Recent notes</h2>
            <div className="space-y-2">
              {data.progress.slice(0, 10).map(p => (
                <div key={p.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-3 text-sm">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{p.goalTitle}</span>
                    <span>{p.date}</span>
                  </div>
                  {p.feltProgress && <p className="mt-1">{p.feltProgress}</p>}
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
