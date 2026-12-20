'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ANCHORS_KEY = 'nxx-private-anchors-encrypted';

interface AnchorEntry {
  id: string;
  date: string;
  title: string;
  category: string;
  description: string;
  whenToUse: string;
  howItHelps: string;
  sensoryDetails: string;
  intensityOrStrength: string;
  lastUsed: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Quick Anchors vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAnchorsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AnchorEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    category: '',
    description: '',
    whenToUse: '',
    howItHelps: '',
    sensoryDetails: '',
    intensityOrStrength: '',
    lastUsed: '',
    reflection: '',
    notes: '',
  });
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
        const encrypted = localStorage.getItem(ANCHORS_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 60) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load anchor entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: AnchorEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 60);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(ANCHORS_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.description.trim()) {
      setMessage('Please name or describe an anchor.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: AnchorEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      category: '',
      description: '',
      whenToUse: '',
      howItHelps: '',
      sensoryDetails: '',
      intensityOrStrength: '',
      lastUsed: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Anchor saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading private vault…</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Quick Anchors & Personal Resources</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only inventory of personal anchors — sensory, cognitive, relational, or environmental — for quick grounding and support. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Anchor Name / Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. Warm tea ritual, Tree outside window"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. sensory, cognitive, relational, place, object"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What is this anchor? How do you access or use it?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">When to Use</label>
            <input
              type="text"
              value={form.whenToUse}
              onChange={(e) => setForm({ ...form, whenToUse: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. rising anxiety, before sleep, after conflict"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How It Helps</label>
            <textarea
              value={form.howItHelps}
              onChange={(e) => setForm({ ...form, howItHelps: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What does it shift or support in you?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Sensory Details (if any)</label>
            <input
              type="text"
              value={form.sensoryDetails}
              onChange={(e) => setForm({ ...form, sensoryDetails: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. warmth, scent of lavender, weight of blanket"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Strength / Reliability (1–10)</label>
              <input
                type="text"
                value={form.intensityOrStrength}
                onChange={(e) => setForm({ ...form, intensityOrStrength: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Last Used / Practiced</label>
              <input
                type="text"
                value={form.lastUsed}
                onChange={(e) => setForm({ ...form, lastUsed: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. yesterday, 3 days ago"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What have you noticed when using this anchor?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any additional context or reminders…"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Anchor Privately'}
          </button>
          {message && <p className="text-center text-sm text-ryvynn-cyan">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Anchors ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No anchors yet. Add one above — they stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || 'Untitled Anchor'}</h3>
                    <p className="text-xs text-gray-500">{entry.date} · {entry.category}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.description && <p className="text-sm text-gray-300"><span className="text-gray-500">Description:</span> {entry.description}</p>}
                {entry.whenToUse && <p className="text-sm text-gray-300"><span className="text-gray-500">When:</span> {entry.whenToUse}</p>}
                {entry.howItHelps && <p className="text-sm text-gray-300"><span className="text-gray-500">How it helps:</span> {entry.howItHelps}</p>}
                {entry.sensoryDetails && <p className="text-sm text-gray-300"><span className="text-gray-500">Sensory:</span> {entry.sensoryDetails}</p>}
                {entry.intensityOrStrength && <p className="text-sm text-gray-300"><span className="text-gray-500">Strength:</span> {entry.intensityOrStrength}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm text-gray-400 italic">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
