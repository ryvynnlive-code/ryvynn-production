'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const IMAGERY_KEY = 'nxx-private-imagery-encrypted';

interface ImageryEntry {
  id: string;
  date: string;
  title: string;
  imageryType: string;
  sceneDescription: string;
  sensoryDetails: string;
  emotionsExperienced: string;
  intensityBefore: string;
  intensityAfter: string;
  insights: string;
  howItHelped: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Visualization & Guided Imagery vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateImageryPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ImageryEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    imageryType: '',
    sceneDescription: '',
    sensoryDetails: '',
    emotionsExperienced: '',
    intensityBefore: '',
    intensityAfter: '',
    insights: '',
    howItHelped: '',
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
        const encrypted = localStorage.getItem(IMAGERY_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load imagery entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: ImageryEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(IMAGERY_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sceneDescription.trim() && !form.imageryType.trim()) {
      setMessage('Please describe the imagery or select a type.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: ImageryEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      imageryType: '',
      sceneDescription: '',
      sensoryDetails: '',
      emotionsExperienced: '',
      intensityBefore: '',
      intensityAfter: '',
      insights: '',
      howItHelped: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Practice logged privately on this device.');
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
        <p>Loading your private vault...</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Visualization & Guided Imagery</h1>
          <p className="text-gray-400 text-sm">
            Private device-only log for visualization and guided imagery practices. Record safe places, healing scenes, future self, resource figures, sensory details, and emotional shifts. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Safe mountain meadow"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Imagery type</label>
              <input
                type="text"
                value={form.imageryType}
                onChange={(e) => setForm({ ...form, imageryType: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Safe place, healing light, future self, protective figure"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Scene description</label>
            <textarea
              value={form.sceneDescription}
              onChange={(e) => setForm({ ...form, sceneDescription: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={3}
              placeholder="Describe the imagery or scene you visualized..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Sensory details</label>
            <textarea
              value={form.sensoryDetails}
              onChange={(e) => setForm({ ...form, sensoryDetails: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Sight, sound, smell, touch, temperature, etc."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions experienced</label>
              <input
                type="text"
                value={form.emotionsExperienced}
                onChange={(e) => setForm({ ...form, emotionsExperienced: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Calm, peace, strength, etc."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Distress / activation"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="After practice"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Insights</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What emerged or became clearer?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How it helped</label>
            <textarea
              value={form.howItHelped}
              onChange={(e) => setForm({ ...form, howItHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Resource, regulation, perspective, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Overall experience or learning"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan text-black font-semibold py-2.5 rounded-lg hover:bg-ryvynn-cyan/90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Log Practice'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your visualizations stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/20 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || entry.imageryType || 'Untitled'}</p>
                    <p className="text-gray-500 text-xs">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.imageryType && <p><span className="text-gray-400">Type:</span> {entry.imageryType}</p>}
                {entry.sceneDescription && <p className="mt-1"><span className="text-gray-400">Scene:</span> {entry.sceneDescription}</p>}
                {entry.sensoryDetails && <p className="mt-1"><span className="text-gray-400">Sensory:</span> {entry.sensoryDetails}</p>}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="mt-1 text-gray-400">Intensity: {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                )}
                {entry.emotionsExperienced && <p className="mt-1"><span className="text-gray-400">Emotions:</span> {entry.emotionsExperienced}</p>}
                {entry.insights && <p className="mt-1"><span className="text-gray-400">Insights:</span> {entry.insights}</p>}
                {entry.howItHelped && <p className="mt-1"><span className="text-gray-400">Helped:</span> {entry.howItHelped}</p>}
                {entry.reflection && <p className="mt-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1"><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
