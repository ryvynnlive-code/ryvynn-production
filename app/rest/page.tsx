'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const REST_KEY = 'nxx-private-rest-encrypted';

interface RestEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatNeededRest: string;
  whatBroughtRest: string;
  restorationExperience: string;
  intensityOfRest: string;
  bodySensations: string;
  emotionsPresent: string;
  howEnergyReturned: string;
  whatSupportedTheRest: string;
  resistanceToRest: string;
  afterEffectOrRenewal: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Rest & Restoration vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateRestPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<RestEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatNeededRest: '',
    whatBroughtRest: '',
    restorationExperience: '',
    intensityOfRest: '',
    bodySensations: '',
    emotionsPresent: '',
    howEnergyReturned: '',
    whatSupportedTheRest: '',
    resistanceToRest: '',
    afterEffectOrRenewal: '',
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
        const raw = localStorage.getItem(REST_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load rest entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: RestEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(REST_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.restorationExperience.trim()) {
      setMessage('Please add at least a title or restoration experience.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: RestEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatNeededRest: '',
        whatBroughtRest: '',
        restorationExperience: '',
        intensityOfRest: '',
        bodySensations: '',
        emotionsPresent: '',
        howEnergyReturned: '',
        whatSupportedTheRest: '',
        resistanceToRest: '',
        afterEffectOrRenewal: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Private entry saved on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Permanently delete this private entry from this device? This cannot be undone.')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setMessage('Entry permanently deleted from this device.');
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-purple mx-auto mb-4"></div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Moments of Rest & Restoration</h1>
          <p className="text-gray-400">
            Private device-only space to notice, honor, and record moments of rest, restoration, and renewal.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-10 space-y-4">
          <h2 className="text-xl font-semibold mb-4">New Entry</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this moment"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What was happening when rest was needed or received?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Needed Rest</label>
            <textarea
              value={form.whatNeededRest}
              onChange={(e) => setForm({ ...form, whatNeededRest: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Body, mind, emotions, or spirit that needed restoration"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Brought Rest</label>
            <textarea
              value={form.whatBroughtRest}
              onChange={(e) => setForm({ ...form, whatBroughtRest: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The practice, place, person, or condition that allowed rest"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Restoration Experience</label>
            <textarea
              value={form.restorationExperience}
              onChange={(e) => setForm({ ...form, restorationExperience: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the experience of rest and restoration"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of Rest (1-10)</label>
              <input
                type="text"
                value={form.intensityOfRest}
                onChange={(e) => setForm({ ...form, intensityOfRest: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
              <input
                type="text"
                value={form.bodySensations}
                onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="What did you notice in your body?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions Present</label>
            <input
              type="text"
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Emotions that accompanied the rest"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How Energy Returned</label>
            <textarea
              value={form.howEnergyReturned}
              onChange={(e) => setForm({ ...form, howEnergyReturned: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any sense of renewal or return of energy"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Supported the Rest</label>
            <textarea
              value={form.whatSupportedTheRest}
              onChange={(e) => setForm({ ...form, whatSupportedTheRest: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Conditions, boundaries, or practices that made rest possible"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Resistance to Rest (if any)</label>
            <textarea
              value={form.resistanceToRest}
              onChange={(e) => setForm({ ...form, resistanceToRest: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any guilt, urgency, or resistance that arose"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-Effect or Renewal</label>
            <textarea
              value={form.afterEffectOrRenewal}
              onChange={(e) => setForm({ ...form, afterEffectOrRenewal: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shifted or opened as a result of the rest?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind note to yourself about allowing rest"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What does this moment of rest teach or mean?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Additional Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Private Entry'}
          </button>

          {message && <p className="text-center text-sm text-green-400">{message}</p>}
        </form>

        <div>
          <h2 className="text-2xl font-bold mb-4">Your Private Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Your first moment of rest will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{entry.title || 'Untitled Moment'}</h3>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.restorationExperience && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Restoration:</span> {entry.restorationExperience}</p>
                  )}
                  {entry.whatBroughtRest && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Brought by:</span> {entry.whatBroughtRest}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
