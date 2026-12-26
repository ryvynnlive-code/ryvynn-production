'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const INTEGRATION_KEY = 'nxx-private-integration-encrypted';

interface IntegrationEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatWasIntegrating: string;
  whatBroughtIntegration: string;
  whatWasAssimilated: string;
  intensityOfIntegration: string;
  bodySensations: string;
  emotionsPresent: string;
  howItFeltInBody: string;
  whatSupportedTheIntegration: string;
  resistanceOrFragmentation: string;
  afterEffectOrWholeness: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Integration & Wholeness vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateIntegrationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<IntegrationEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatWasIntegrating: '',
    whatBroughtIntegration: '',
    whatWasAssimilated: '',
    intensityOfIntegration: '',
    bodySensations: '',
    emotionsPresent: '',
    howItFeltInBody: '',
    whatSupportedTheIntegration: '',
    resistanceOrFragmentation: '',
    afterEffectOrWholeness: '',
    selfCompassionNote: '',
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
      if (!user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(INTEGRATION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load integration entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: IntegrationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(INTEGRATION_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.whatWasAssimilated.trim()) {
      setMessage('Please add at least a title or what was assimilated.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: IntegrationEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatWasIntegrating: '',
        whatBroughtIntegration: '',
        whatWasAssimilated: '',
        intensityOfIntegration: '',
        bodySensations: '',
        emotionsPresent: '',
        howItFeltInBody: '',
        whatSupportedTheIntegration: '',
        resistanceOrFragmentation: '',
        afterEffectOrWholeness: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Private entry saved on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this private entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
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
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2">Moments of Integration & Wholeness</h1>
          <p className="text-gray-400 mt-1">
            A private, device-only space to notice, honor, and record moments of integration, assimilation, and felt wholeness.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A short name for this moment of integration"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening when integration began?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was integrating</label>
            <textarea
              value={form.whatWasIntegrating}
              onChange={(e) => setForm({ ...form, whatWasIntegrating: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What parts, experiences, or insights were coming together?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the integration</label>
            <textarea
              value={form.whatBroughtIntegration}
              onChange={(e) => setForm({ ...form, whatBroughtIntegration: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What supported the coming together (time, reflection, practice, safety...)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was assimilated</label>
            <textarea
              value={form.whatWasAssimilated}
              onChange={(e) => setForm({ ...form, whatWasAssimilated: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was brought into a larger sense of self or understanding?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of integration (1–10)</label>
            <input
              type="text"
              value={form.intensityOfIntegration}
              onChange={(e) => setForm({ ...form, intensityOfIntegration: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How complete or gentle did the integration feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you notice in the body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How it felt in the body</label>
            <textarea
              value={form.howItFeltInBody}
              onChange={(e) => setForm({ ...form, howItFeltInBody: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How did the sense of wholeness register somatically?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the integration</label>
            <textarea
              value={form.whatSupportedTheIntegration}
              onChange={(e) => setForm({ ...form, whatSupportedTheIntegration: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Additional supports, practices, or conditions that helped"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Resistance or fragmentation</label>
            <textarea
              value={form.resistanceOrFragmentation}
              onChange={(e) => setForm({ ...form, resistanceOrFragmentation: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any parts that resisted or remained separate?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effect or sense of wholeness</label>
            <textarea
              value={form.afterEffectOrWholeness}
              onChange={(e) => setForm({ ...form, afterEffectOrWholeness: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What opened or settled afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind note to yourself about this process"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What does this moment of integration mean for you?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save private entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your private moments</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of integration will appear here.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium text-white">{entry.title || 'Untitled moment'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.whatWasAssimilated && (
                  <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Assimilated: </span>{entry.whatWasAssimilated}</p>
                )}
                {entry.afterEffectOrWholeness && (
                  <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Wholeness: </span>{entry.afterEffectOrWholeness}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-400 mt-2 italic">{entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
