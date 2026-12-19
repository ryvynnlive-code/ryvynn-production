'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const METTA_KEY = 'nxx-private-metta-encrypted';

interface MettaEntry {
  id: string;
  date: string;
  title: string;
  durationMinutes: string;
  focusTarget: string;
  phrasesUsed: string;
  experienceDuring: string;
  warmthIntensity: string;
  barriers: string;
  whatHelped: string;
  afterEffects: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Loving-Kindness (Metta) vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMettaPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<MettaEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    durationMinutes: '',
    focusTarget: 'self',
    phrasesUsed: '',
    experienceDuring: '',
    warmthIntensity: '',
    barriers: '',
    whatHelped: '',
    afterEffects: '',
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
        const encrypted = localStorage.getItem(METTA_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load Metta entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: MettaEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(METTA_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.phrasesUsed.trim() && !form.experienceDuring.trim()) {
      setMessage('Please describe the phrases used or your experience.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: MettaEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      durationMinutes: '',
      focusTarget: 'self',
      phrasesUsed: '',
      experienceDuring: '',
      warmthIntensity: '',
      barriers: '',
      whatHelped: '',
      afterEffects: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Loving-Kindness (Metta) Practice</h1>
          <p className="text-gray-400 text-sm">
            Private device-only log for cultivating compassion toward self and others. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Session title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g., Morning self-compassion, Difficult person practice"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration (minutes)</label>
              <input
                type="text"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="e.g., 10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Focus target</label>
              <select
                value={form.focusTarget}
                onChange={(e) => setForm({ ...form, focusTarget: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              >
                <option value="self">Self</option>
                <option value="loved one">Loved one / benefactor</option>
                <option value="neutral person">Neutral person</option>
                <option value="difficult person">Difficult person</option>
                <option value="all beings">All beings</option>
                <option value="group or situation">Group or situation</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Phrases used</label>
            <textarea
              value={form.phrasesUsed}
              onChange={(e) => setForm({ ...form, phrasesUsed: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g., May I be safe. May I be happy. May I be healthy. May I live with ease."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Experience during practice</label>
            <textarea
              value={form.experienceDuring}
              onChange={(e) => setForm({ ...form, experienceDuring: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What arose in body, mind, or emotions while offering the phrases."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Warmth or compassion intensity (1-10)</label>
            <input
              type="text"
              value={form.warmthIntensity}
              onChange={(e) => setForm({ ...form, warmthIntensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How strong the sense of warmth or goodwill felt"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Barriers or difficulties</label>
            <textarea
              value={form.barriers}
              onChange={(e) => setForm({ ...form, barriers: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Resistance, distraction, numbness, grief, or other challenges."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Adjustments, images, breath, or reminders that supported the practice."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effects</label>
            <textarea
              value={form.afterEffects}
              onChange={(e) => setForm({ ...form, afterEffects: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How you felt afterward or any shifts noticed."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Insights about compassion, self, or relationships."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional context or reminders."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/80 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Log practice privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Metta practice log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Begin with a short session above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-medium">{entry.title || `${entry.focusTarget} practice`}</h3>
                      <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-300 capitalize">{entry.focusTarget}</span>
                      {entry.durationMinutes && (
                        <span className="text-xs text-gray-500 ml-2">{entry.durationMinutes} min</span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="text-sm space-y-1 text-gray-300">
                    {entry.phrasesUsed && <p><span className="text-gray-500">Phrases:</span> {entry.phrasesUsed}</p>}
                    {entry.experienceDuring && <p><span className="text-gray-500">During:</span> {entry.experienceDuring}</p>}
                    {entry.warmthIntensity && <p><span className="text-gray-500">Warmth:</span> {entry.warmthIntensity}</p>}
                    {entry.barriers && <p><span className="text-gray-500">Barriers:</span> {entry.barriers}</p>}
                    {entry.whatHelped && <p><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>}
                    {entry.afterEffects && <p><span className="text-gray-500">After:</span> {entry.afterEffects}</p>}
                    {entry.reflection && <p><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                    {entry.notes && <p><span className="text-gray-500">Notes:</span> {entry.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
