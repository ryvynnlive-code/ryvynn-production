'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const LEGACY_KEY = 'nxx-private-legacy-encrypted';

interface LegacyEntry {
  id: string;
  date: string;
  title: string;
  contributionOrAct: string;
  whoOrWhatImpacted: string;
  howItAlignedWithValues: string;
  personalMeaning: string;
  emotionsFelt: string;
  intensityOfFulfillment: string;
  bodySensations: string;
  whatILearned: string;
  futureLegacyIntention: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Legacy & Contribution vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateLegacyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<LegacyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    contributionOrAct: '',
    whoOrWhatImpacted: '',
    howItAlignedWithValues: '',
    personalMeaning: '',
    emotionsFelt: '',
    intensityOfFulfillment: '',
    bodySensations: '',
    whatILearned: '',
    futureLegacyIntention: '',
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
        const encrypted = localStorage.getItem(LEGACY_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load legacy entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: LegacyEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(LEGACY_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.contributionOrAct.trim()) {
      setMessage('Please add at least a title or the contribution/act.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: LegacyEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      contributionOrAct: '',
      whoOrWhatImpacted: '',
      howItAlignedWithValues: '',
      personalMeaning: '',
      emotionsFelt: '',
      intensityOfFulfillment: '',
      bodySensations: '',
      whatILearned: '',
      futureLegacyIntention: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Legacy & Contribution entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this legacy entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Legacy & Contribution vault...</p>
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
          <h1 className="text-2xl font-semibold mt-2">Legacy & Contribution</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to reflect on the contributions you have made, the impact you have had, and the legacy you wish to cultivate — all stored only on this device.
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
              placeholder="A short name for this contribution or reflection"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Contribution or act</label>
            <textarea
              value={form.contributionOrAct}
              onChange={(e) => setForm({ ...form, contributionOrAct: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you did, offered, or created..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Who or what was impacted</label>
            <textarea
              value={form.whoOrWhatImpacted}
              onChange={(e) => setForm({ ...form, whoOrWhatImpacted: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="People, communities, ideas, or environments touched..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">How it aligned with values</label>
            <textarea
              value={form.howItAlignedWithValues}
              onChange={(e) => setForm({ ...form, howItAlignedWithValues: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Connection to what matters most to you..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Personal meaning</label>
            <textarea
              value={form.personalMeaning}
              onChange={(e) => setForm({ ...form, personalMeaning: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What this contribution means to you personally..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions felt</label>
            <textarea
              value={form.emotionsFelt}
              onChange={(e) => setForm({ ...form, emotionsFelt: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Pride, humility, connection, satisfaction, tenderness..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity of fulfillment (1-10)</label>
            <input
              type="text"
              value={form.intensityOfFulfillment}
              onChange={(e) => setForm({ ...form, intensityOfFulfillment: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How fulfilling or meaningful this felt"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Warmth, openness, groundedness, lightness..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What I learned</label>
            <textarea
              value={form.whatILearned}
              onChange={(e) => setForm({ ...form, whatILearned: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Insights about myself, others, or contribution..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Future legacy intention</label>
            <textarea
              value={form.futureLegacyIntention}
              onChange={(e) => setForm({ ...form, futureLegacyIntention: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How this informs what you wish to continue or create..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind acknowledgment of your efforts and impact..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What this reveals about the mark you are making..."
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
          <h2 className="text-lg font-medium mb-4">Your Legacy & Contribution Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Reflecting on contribution is itself a meaningful act.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled contribution'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.contributionOrAct && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Contribution:</span> {entry.contributionOrAct}</p>
                  )}
                  {entry.whoOrWhatImpacted && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Impacted:</span> {entry.whoOrWhatImpacted}</p>
                  )}
                  {entry.howItAlignedWithValues && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Values alignment:</span> {entry.howItAlignedWithValues}</p>
                  )}
                  {entry.personalMeaning && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Personal meaning:</span> {entry.personalMeaning}</p>
                  )}
                  {entry.emotionsFelt && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsFelt}</p>
                  )}
                  {entry.intensityOfFulfillment && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Fulfillment:</span> {entry.intensityOfFulfillment}</p>
                  )}
                  {entry.bodySensations && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>
                  )}
                  {entry.whatILearned && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Learned:</span> {entry.whatILearned}</p>
                  )}
                  {entry.futureLegacyIntention && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Future intention:</span> {entry.futureLegacyIntention}</p>
                  )}
                  {entry.selfCompassionNote && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                  )}
                  {entry.notes && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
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
