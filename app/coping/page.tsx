'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COPING_KEY = 'nxx-private-coping-skills-encrypted';

interface CopingSkill {
  id: string;
  date: string;
  skillName: string;
  category: string;
  description: string;
  whenItHelps: string;
  effectiveness: number;
  notes: string;
  lastPracticed?: string;
}

const CATEGORIES = [
  'Breathing',
  'Grounding',
  'Cognitive',
  'Physical',
  'Social / Connection',
  'Distraction',
  'Problem-solving',
  'Self-compassion',
  'Somatic / Body',
  'Other',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Coping Skills vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCopingSkillsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CopingSkill[]>([]);
  const [form, setForm] = useState({
    skillName: '',
    category: 'Breathing',
    description: '',
    whenItHelps: '',
    effectiveness: 7,
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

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
        const stored = localStorage.getItem(COPING_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        setMessage('Could not decrypt existing data. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: CopingSkill[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(COPING_KEY, encrypted);
      setEntries(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addEntry() {
    if (!form.skillName.trim()) return;
    const entry: CopingSkill = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      skillName: form.skillName.trim(),
      category: form.category,
      description: form.description.trim(),
      whenItHelps: form.whenItHelps.trim(),
      effectiveness: form.effectiveness,
      notes: form.notes.trim(),
    };
    const updated = [entry, ...entries].slice(0, 150);
    await saveEntries(updated);
    setForm({
      skillName: '',
      category: 'Breathing',
      description: '',
      whenItHelps: '',
      effectiveness: 7,
      notes: '',
    });
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently remove this coping skill from this device?')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
  }

  async function markPracticed(id: string) {
    const updated = entries.map(e =>
      e.id === id ? { ...e, lastPracticed: new Date().toISOString().split('T')[0] } : e
    );
    await saveEntries(updated);
  }

  const filtered = filterCategory === 'All'
    ? entries
    : entries.filter(e => e.category === filterCategory);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Coping Skills Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private library of your personal coping strategies. Catalog what works, when it helps, and how effective it is. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* New entry form */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold">Add a Coping Skill</h2>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Skill Name</label>
            <input
              type="text"
              value={form.skillName}
              onChange={e => setForm({ ...form, skillName: e.target.value })}
              placeholder="e.g. 4-7-8 Breathing, 5-4-3-2-1 Grounding, Walk outside"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Category</label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Description / Steps</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="How to do it, step by step"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">When It Helps</label>
            <textarea
              value={form.whenItHelps}
              onChange={e => setForm({ ...form, whenItHelps: e.target.value })}
              placeholder="Situations, emotions, or triggers where this is useful"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Effectiveness (1–10)</label>
            <input
              type="range"
              min="1"
              max="10"
              value={form.effectiveness}
              onChange={e => setForm({ ...form, effectiveness: parseInt(e.target.value) })}
              className="w-full"
            />
            <p className="text-xs text-center text-gray-400">{form.effectiveness}/10</p>
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="Variations, tips, or personal observations"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <button
            onClick={addEntry}
            disabled={saving || !form.skillName.trim()}
            className="w-full bg-ryvynn-cyan text-black font-medium py-2 rounded-lg hover:opacity-90 disabled:opacity-50 text-sm"
          >
            {saving ? 'Saving…' : 'Save Skill Privately'}
          </button>
        </div>

        {/* Filter */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setFilterCategory('All')}
            className={`text-xs px-3 py-1 rounded-full border ${filterCategory === 'All' ? 'border-ryvynn-cyan text-ryvynn-cyan' : 'border-gray-700 text-gray-400'}`}
          >
            All ({entries.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = entries.filter(e => e.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`text-xs px-3 py-1 rounded-full border ${filterCategory === cat ? 'border-ryvynn-cyan text-ryvynn-cyan' : 'border-gray-700 text-gray-400'}`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Entries list */}
        <div className="mt-6 space-y-4">
          <h2 className="font-semibold text-lg">Your Coping Skills ({filtered.length})</h2>
          {filtered.length === 0 && (
            <p className="text-gray-500 text-sm">No skills in this view yet. Add one above.</p>
          )}
          {filtered.map(entry => (
            <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-ryvynn-cyan">{entry.skillName}</h3>
                  <p className="text-xs text-gray-500">{entry.category} · Effectiveness {entry.effectiveness}/10 · Added {entry.date}</p>
                  {entry.lastPracticed && (
                    <p className="text-xs text-green-400">Last practiced: {entry.lastPracticed}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => markPracticed(entry.id)}
                    className="text-xs text-ryvynn-cyan hover:underline"
                  >
                    Practiced
                  </button>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              </div>
              {entry.description && (
                <div>
                  <p className="text-xs text-gray-400">Description / Steps</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.description}</p>
                </div>
              )}
              {entry.whenItHelps && (
                <div>
                  <p className="text-xs text-gray-400">When It Helps</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.whenItHelps}</p>
                </div>
              )}
              {entry.notes && (
                <div>
                  <p className="text-xs text-gray-400">Notes</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
