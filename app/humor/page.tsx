'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const HUMOR_KEY = 'nxx-private-humor-encrypted';

interface HumorEntry {
  id: string;
  date: string;
  title: string;
  momentOrPractice: string;
  whatMadeItFunny: string;
  intensityBefore: string;
  intensityAfter: string;
  bodySensations: string;
  emotionsBeforeAfter: string;
  barriersToHumor: string;
  whatShiftedOrHelped: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Humor & Laughter vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateHumorPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<HumorEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    momentOrPractice: '',
    whatMadeItFunny: '',
    intensityBefore: '',
    intensityAfter: '',
    bodySensations: '',
    emotionsBeforeAfter: '',
    barriersToHumor: '',
    whatShiftedOrHelped: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const encrypted = localStorage.getItem(HUMOR_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load humor entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: HumorEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(HUMOR_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.momentOrPractice.trim()) {
      setMessage('Please add at least a title or the moment/practice.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: HumorEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      momentOrPractice: '',
      whatMadeItFunny: '',
      intensityBefore: '',
      intensityAfter: '',
      bodySensations: '',
      emotionsBeforeAfter: '',
      barriersToHumor: '',
      whatShiftedOrHelped: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Humor & Laughter entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this humor entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Humor & Laughter vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold mt-2">Humor & Laughter</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to notice, practice, and reflect on moments of humor, laughter, playfulness with absurdity, or intentional lightening that supports regulation and perspective.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-5 mb-8">
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this moment or practice"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Moment or practice</label>
            <textarea
              value={form.momentOrPractice}
              onChange={(e) => setForm({ ...form, momentOrPractice: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Noticed absurdity in a situation, shared a joke, watched something light, intentional silly movement..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What made it funny or light</label>
            <textarea
              value={form.whatMadeItFunny}
              onChange={(e) => setForm({ ...form, whatMadeItFunny: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Unexpected twist, self-deprecation that felt kind, shared recognition..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Heaviness, tension, or stuckness"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="After the moment of humor"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Chest opening, face softening, breath changing, shaking with laughter..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions before / after</label>
            <textarea
              value={form.emotionsBeforeAfter}
              onChange={(e) => setForm({ ...form, emotionsBeforeAfter: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tight and serious → lighter; stuck → more flexible..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Barriers to humor (if any)</label>
            <textarea
              value={form.barriersToHumor}
              onChange={(e) => setForm({ ...form, barriersToHumor: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Felt inappropriate, fear of being misunderstood, too activated..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What shifted or helped</label>
            <textarea
              value={form.whatShiftedOrHelped}
              onChange={(e) => setForm({ ...form, whatShiftedOrHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Naming the absurdity, allowing a small smile, sharing with someone safe..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind word about allowing lightness or noticing humor"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What this shows about flexibility, perspective, or connection..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately on this device'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Humor & Laughter Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. A small noticing is enough to begin.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.momentOrPractice && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Moment:</span> {entry.momentOrPractice}</p>
                  )}
                  {entry.whatMadeItFunny && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Funny because:</span> {entry.whatMadeItFunny}</p>
                  )}
                  {(entry.intensityBefore || entry.intensityAfter) && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Intensity:</span> {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}
                    </p>
                  )}
                  {entry.whatShiftedOrHelped && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Shifted:</span> {entry.whatShiftedOrHelped}</p>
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
    </div>
  );
}
