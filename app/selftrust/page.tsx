'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELFTRUST_KEY = 'nxx-private-selftrust-encrypted';

interface SelfTrustEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltLikeSelfTrust: string;
  evidenceOfSelfTrust: string;
  selfTrustExperience: string;
  intensityOfSelfTrust: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheTrust: string;
  whatYouLearnedOrGained: string;
  afterEffectOrInsight: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Trust & Inner Confidence vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfTrustPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfTrustEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltLikeSelfTrust: '',
    evidenceOfSelfTrust: '',
    selfTrustExperience: '',
    intensityOfSelfTrust: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheTrust: '',
    whatYouLearnedOrGained: '',
    afterEffectOrInsight: '',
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
        const raw = localStorage.getItem(SELFTRUST_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selftrust entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfTrustEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELFTRUST_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.selfTrustExperience.trim() && !form.whatFeltLikeSelfTrust.trim()) {
      setMessage('Please add at least a title, self-trust experience, or what felt like self-trust.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfTrustEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltLikeSelfTrust: '',
        evidenceOfSelfTrust: '',
        selfTrustExperience: '',
        intensityOfSelfTrust: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheTrust: '',
        whatYouLearnedOrGained: '',
        afterEffectOrInsight: '',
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
          <h1 className="text-4xl font-bold mb-2">Moments of Self-Trust & Inner Confidence</h1>
          <p className="text-gray-400">
            Private device-only space to notice, honor, and strengthen moments of self-trust, inner knowing, confidence in your judgment, and trusting yourself.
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
              placeholder="A short name for this moment of self-trust"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What situation, decision, or moment brought up self-trust?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What felt like self-trust</label>
            <textarea
              value={form.whatFeltLikeSelfTrust}
              onChange={(e) => setForm({ ...form, whatFeltLikeSelfTrust: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the moment, choice, or inner knowing that felt like trusting yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How you bounced back or adapted</label>
            <textarea
              value={form.howYouBouncedBackOrAdapted}
              onChange={(e) => setForm({ ...form, howYouBouncedBackOrAdapted: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you do, feel, or choose that helped you move through or recover?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-trust experience</label>
            <textarea
              value={form.selfTrustExperience}
              onChange={(e) => setForm({ ...form, selfTrustExperience: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the felt sense of trusting yourself, your judgment, or your inner knowing"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">SelfTrust experience</label>
            <textarea
              value={form.selftrustExperience}
              onChange={(e) => setForm({ ...form, selftrustExperience: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the felt sense of bouncing back, adapting, or finding your strength"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of selftrust (1–10)</label>
            <input
              type="text"
              value={form.intensityOfSelfTrust}
              onChange={(e) => setForm({ ...form, intensityOfSelfTrust: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong did the selftrust feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where and how did you notice this trust or confidence in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What emotions arose during or after this moment of self-trust?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the self-trust</label>
            <textarea
              value={form.whatSupportedTheTrust}
              onChange={(e) => setForm({ ...form, whatSupportedTheTrust: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="People, practices, past experiences, values, or inner resources that helped you trust yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What you learned or gained</label>
            <textarea
              value={form.whatYouLearnedOrGained}
              onChange={(e) => setForm({ ...form, whatYouLearnedOrGained: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Insights about your capacity to trust yourself or what you gained"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effect or insight</label>
            <textarea
              value={form.afterEffectOrInsight}
              onChange={(e) => setForm({ ...form, afterEffectOrInsight: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How has this moment of self-trust continued to affect you?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about this experience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any further thoughts or integration"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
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
            <p className="text-gray-500 text-center py-8">No entries yet. Your first moment of self-trust will appear here, encrypted on this device only.</p>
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
                  {entry.selfTrustExperience && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Experience:</span> {entry.selfTrustExperience}</p>
                  )}
                  {entry.whatFeltLikeSelfTrust && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Self-trust moment:</span> {entry.whatFeltLikeSelfTrust}</p>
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
