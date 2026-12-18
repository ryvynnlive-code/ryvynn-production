'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RESOURCING_KEY = 'nxx-private-resourcing-encrypted';

interface ResourcingEntry {
  id: string;
  date: string;
  resourceType: string;
  nameOrTitle: string;
  description: string;
  sensoryDetails: string;
  bodyFeel: string;
  whenToUse: string;
  howItHelps: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Resourcing & Safe Place vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateResourcingPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ResourcingEntry[]>([]);
  const [form, setForm] = useState({
    resourceType: 'Safe Place',
    nameOrTitle: '',
    description: '',
    sensoryDetails: '',
    bodyFeel: '',
    whenToUse: '',
    howItHelps: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(RESOURCING_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error(e);
        setMessage('Could not decrypt vault. Check passphrase or start fresh.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(next: ResourcingEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(RESOURCING_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nameOrTitle.trim() && !form.description.trim()) {
      setMessage('Please add at least a name or description.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: ResourcingEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      ...form,
    };
    const next = [entry, ...entries].slice(0, 100);
    await saveEntries(next);
    setForm({
      resourceType: 'Safe Place',
      nameOrTitle: '',
      description: '',
      sensoryDetails: '',
      bodyFeel: '',
      whenToUse: '',
      howItHelps: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Resource saved privately on this device.');
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this resource entry? This cannot be undone.')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
  }

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🌿</div>
          <p className="text-gray-400">Loading private vault…</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <PrivacyAssurance />
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Resourcing & Safe Place
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Private, device-only vault for building internal resources, safe places, and protective figures. Nothing is stored on any server.
          </p>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Resource type</label>
            <select
              value={form.resourceType}
              onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
            >
              <option>Safe Place</option>
              <option>Nurturing Figure</option>
              <option>Protective Figure</option>
              <option>Wise Figure</option>
              <option>Internal Resource</option>
              <option>External Resource</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name or title</label>
            <input
              type="text"
              value={form.nameOrTitle}
              onChange={(e) => setForm({ ...form, nameOrTitle: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="e.g. My lakeside cabin"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={3}
              placeholder="What does this resource look or feel like?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Sensory details</label>
            <textarea
              value={form.sensoryDetails}
              onChange={(e) => setForm({ ...form, sensoryDetails: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="Sights, sounds, smells, textures..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">How it feels in the body</label>
            <input
              type="text"
              value={form.bodyFeel}
              onChange={(e) => setForm({ ...form, bodyFeel: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="e.g. Warmth in chest, grounded feet"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">When to use it</label>
            <input
              type="text"
              value={form.whenToUse}
              onChange={(e) => setForm({ ...form, whenToUse: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="Before sleep, during anxiety, etc."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">How it helps</label>
            <textarea
              value={form.howItHelps}
              onChange={(e) => setForm({ ...form, howItHelps: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-white text-black font-semibold py-2 rounded hover:bg-gray-200 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Resource Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Resources ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No resources yet. Create your first safe place or resource above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date} · {entry.resourceType}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.nameOrTitle && (
                    <p className="font-medium">{entry.nameOrTitle}</p>
                  )}
                  {entry.description && (
                    <p className="text-sm text-gray-300 mt-1">{entry.description}</p>
                  )}
                  {entry.bodyFeel && (
                    <p className="text-sm text-gray-400 mt-1">Body: {entry.bodyFeel}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-400 mt-2 italic">{entry.reflection}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
