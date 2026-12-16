'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const TRAUMA_KEY = 'nxx-private-trauma-encrypted';

interface TraumaEntry {
  id: string;
  date: string;
  titleOrMemory: string;
  contextOrWhen: string;
  emotions: string;
  bodySensations: string;
  automaticThoughts: string;
  impactOnLife: string;
  whatHelpedSoothe: string;
  compassionateReframe: string;
  currentSafety: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Trauma Processing & Healing vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateTraumaPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<TraumaEntry[]>([]);
  const [form, setForm] = useState({
    titleOrMemory: '',
    contextOrWhen: '',
    emotions: '',
    bodySensations: '',
    automaticThoughts: '',
    impactOnLife: '',
    whatHelpedSoothe: '',
    compassionateReframe: '',
    currentSafety: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(TRAUMA_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          setEntries(JSON.parse(decrypted));
        }
      } catch (err) {
        console.error('Decrypt failed', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: TraumaEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(TRAUMA_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titleOrMemory.trim()) {
      setMessage('Please give this entry a title or brief label.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: TraumaEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      titleOrMemory: '',
      contextOrWhen: '',
      emotions: '',
      bodySensations: '',
      automaticThoughts: '',
      impactOnLife: '',
      whatHelpedSoothe: '',
      compassionateReframe: '',
      currentSafety: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Trauma Processing & Healing</h1>
          <p className="text-gray-400 text-sm">
            Private space to gently process memories, impacts, and healing steps. Stored only on this device with client-side encryption. Go at your own pace.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title or memory label</label>
            <input
              type="text"
              value={form.titleOrMemory}
              onChange={(e) => setForm({ ...form, titleOrMemory: e.target.value })}
              placeholder="Brief private label (e.g., event from childhood, specific incident)"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or when</label>
            <textarea
              value={form.contextOrWhen}
              onChange={(e) => setForm({ ...form, contextOrWhen: e.target.value })}
              placeholder="When it happened, where, or surrounding circumstances (optional)."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotions}
              onChange={(e) => setForm({ ...form, emotions: e.target.value })}
              placeholder="What feelings arise when you connect with this?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              placeholder="Any physical sensations, tension, or somatic responses."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Automatic thoughts</label>
            <textarea
              value={form.automaticThoughts}
              onChange={(e) => setForm({ ...form, automaticThoughts: e.target.value })}
              placeholder="Thoughts that come up automatically."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Impact on life</label>
            <textarea
              value={form.impactOnLife}
              onChange={(e) => setForm({ ...form, impactOnLife: e.target.value })}
              placeholder="How has this affected you over time?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped soothe</label>
            <textarea
              value={form.whatHelpedSoothe}
              onChange={(e) => setForm({ ...form, whatHelpedSoothe: e.target.value })}
              placeholder="Actions, people, practices, or insights that brought relief."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate reframe</label>
            <textarea
              value={form.compassionateReframe}
              onChange={(e) => setForm({ ...form, compassionateReframe: e.target.value })}
              placeholder="A gentler way to hold this now, if one arises."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Current safety</label>
            <textarea
              value={form.currentSafety}
              onChange={(e) => setForm({ ...form, currentSafety: e.target.value })}
              placeholder="How safe do you feel right now? Any grounding or support available?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately'}
          </button>
          {message && <p className="text-sm text-center text-gray-400">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. This space is yours alone.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-xs"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <h3 className="font-medium text-white mb-3">{entry.titleOrMemory}</h3>
                {entry.contextOrWhen && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Context:</span> {entry.contextOrWhen}</p>
                )}
                {entry.emotions && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotions}</p>
                )}
                {entry.bodySensations && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>
                )}
                {entry.automaticThoughts && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Thoughts:</span> {entry.automaticThoughts}</p>
                )}
                {entry.impactOnLife && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Impact:</span> {entry.impactOnLife}</p>
                )}
                {entry.whatHelpedSoothe && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">What helped:</span> {entry.whatHelpedSoothe}</p>
                )}
                {entry.compassionateReframe && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Reframe:</span> {entry.compassionateReframe}</p>
                )}
                {entry.currentSafety && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Safety:</span> {entry.currentSafety}</p>
                )}
                {entry.notes && (
                  <p className="text-sm text-gray-300"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
