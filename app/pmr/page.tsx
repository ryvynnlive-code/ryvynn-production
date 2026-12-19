'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const PMR_KEY = 'nxx-private-pmr-encrypted';

interface PMREntry {
  id: string;
  date: string;
  title: string;
  muscleGroups: string;
  durationMinutes: string;
  intensityBefore: string;
  intensityAfter: string;
  tensionNoticed: string;
  releaseExperience: string;
  bodySensationsAfter: string;
  whatHelped: string;
  insights: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Progressive Muscle Relaxation vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivatePMRPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<PMREntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    muscleGroups: '',
    durationMinutes: '',
    intensityBefore: '',
    intensityAfter: '',
    tensionNoticed: '',
    releaseExperience: '',
    bodySensationsAfter: '',
    whatHelped: '',
    insights: '',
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
        const encrypted = localStorage.getItem(PMR_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load PMR entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: PMREntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(PMR_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.muscleGroups.trim() && !form.tensionNoticed.trim()) {
      setMessage('Please note the muscle groups or tension you noticed.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: PMREntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      muscleGroups: '',
      durationMinutes: '',
      intensityBefore: '',
      intensityAfter: '',
      tensionNoticed: '',
      releaseExperience: '',
      bodySensationsAfter: '',
      whatHelped: '',
      insights: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Progressive Muscle Relaxation</h1>
          <p className="text-gray-400 text-sm">
            Private device-only log for progressive muscle relaxation (PMR) sessions. Track muscle groups, tension and release, body sensations, and shifts in intensity. Everything stays encrypted on this device.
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
                placeholder="e.g., Full body evening PMR"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Muscle groups focused on</label>
              <input
                type="text"
                value={form.muscleGroups}
                onChange={(e) => setForm({ ...form, muscleGroups: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Hands, shoulders, face, full body"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration (minutes)</label>
              <input
                type="text"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., 10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Tension / stress level"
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
            <label className="block text-sm text-gray-400 mb-1">Tension noticed</label>
            <textarea
              value={form.tensionNoticed}
              onChange={(e) => setForm({ ...form, tensionNoticed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Where and how tension showed up..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Release experience</label>
            <textarea
              value={form.releaseExperience}
              onChange={(e) => setForm({ ...form, releaseExperience: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What the release felt like..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations after</label>
            <textarea
              value={form.bodySensationsAfter}
              onChange={(e) => setForm({ ...form, bodySensationsAfter: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Warmth, heaviness, lightness, tingling..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Pace, guidance, specific groups, environment..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Insights</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Anything you noticed about your body or mind..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="How this practice serves you..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan text-black font-medium py-2.5 rounded-lg hover:bg-ryvynn-cyan/90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Log Practice'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Sessions ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No sessions logged yet. Your practice history stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/20 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-medium">{entry.title || 'PMR Session'}</span>
                    <span className="text-gray-500 ml-2">{entry.date}</span>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-gray-300"><strong>Groups:</strong> {entry.muscleGroups || '—'}</p>
                <p className="text-gray-300"><strong>Duration:</strong> {entry.durationMinutes || '—'} min</p>
                <p className="text-gray-300"><strong>Intensity:</strong> {entry.intensityBefore || '—'} → {entry.intensityAfter || '—'}</p>
                {entry.tensionNoticed && <p className="text-gray-400 mt-1"><strong>Tension:</strong> {entry.tensionNoticed}</p>}
                {entry.releaseExperience && <p className="text-gray-400"><strong>Release:</strong> {entry.releaseExperience}</p>}
                {entry.bodySensationsAfter && <p className="text-gray-400"><strong>After:</strong> {entry.bodySensationsAfter}</p>}
                {entry.whatHelped && <p className="text-gray-400"><strong>Helped:</strong> {entry.whatHelped}</p>}
                {entry.insights && <p className="text-gray-400"><strong>Insights:</strong> {entry.insights}</p>}
                {entry.reflection && <p className="text-gray-400"><strong>Reflection:</strong> {entry.reflection}</p>}
                {entry.notes && <p className="text-gray-500 mt-1">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
