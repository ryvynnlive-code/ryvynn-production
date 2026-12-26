'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RESILIENCE_KEY = 'nxx-private-resilience-encrypted';

interface ResilienceEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatWasDifficult: string;
  howYouBouncedBackOrAdapted: string;
  evidenceOfStrengthOrResilience: string;
  resilienceExperience: string;
  intensityOfResilience: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheBounceBack: string;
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
      'Set a private passphrase for your encrypted Moments of Resilience & Bounce-Back vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateResiliencePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ResilienceEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatWasDifficult: '',
    howYouBouncedBackOrAdapted: '',
    evidenceOfStrengthOrResilience: '',
    resilienceExperience: '',
    intensityOfResilience: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheBounceBack: '',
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
        const raw = localStorage.getItem(RESILIENCE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load resilience entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: ResilienceEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(RESILIENCE_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.resilienceExperience.trim() && !form.howYouBouncedBackOrAdapted.trim()) {
      setMessage('Please add at least a title, resilience experience, or how you bounced back.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: ResilienceEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatWasDifficult: '',
        howYouBouncedBackOrAdapted: '',
        evidenceOfStrengthOrResilience: '',
        resilienceExperience: '',
        intensityOfResilience: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheBounceBack: '',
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
          <h1 className="text-4xl font-bold mb-2">Moments of Resilience & Bounce-Back</h1>
          <p className="text-gray-400">
            Private device-only space to notice, honor, and strengthen moments of resilience, adaptation, recovery, and inner strength after difficulty.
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
              placeholder="A short name for this moment of resilience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What challenge, setback, or difficulty were you facing?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was difficult</label>
            <textarea
              value={form.whatWasDifficult}
              onChange={(e) => setForm({ ...form, whatWasDifficult: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What made this hard, painful, or overwhelming?"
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
            <label className="block text-sm text-gray-400 mb-1">Evidence of strength or resilience</label>
            <textarea
              value={form.evidenceOfStrengthOrResilience}
              onChange={(e) => setForm({ ...form, evidenceOfStrengthOrResilience: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shows you were stronger, more capable, or more resourceful than you realized?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Resilience experience</label>
            <textarea
              value={form.resilienceExperience}
              onChange={(e) => setForm({ ...form, resilienceExperience: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the felt sense of bouncing back, adapting, or finding your strength"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of resilience (1–10)</label>
            <input
              type="text"
              value={form.intensityOfResilience}
              onChange={(e) => setForm({ ...form, intensityOfResilience: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong did the resilience feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where and how did you notice this in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What emotions arose during or after the bounce-back?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the bounce-back</label>
            <textarea
              value={form.whatSupportedTheBounceBack}
              onChange={(e) => setForm({ ...form, whatSupportedTheBounceBack: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="People, practices, inner resources, environment, or tools that helped"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What you learned or gained</label>
            <textarea
              value={form.whatYouLearnedOrGained}
              onChange={(e) => setForm({ ...form, whatYouLearnedOrGained: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Insights, strengths, or capacities you discovered or strengthened"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effect or insight</label>
            <textarea
              value={form.afterEffectOrInsight}
              onChange={(e) => setForm({ ...form, afterEffectOrInsight: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How has this moment continued to affect you?"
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
            <p className="text-gray-500 text-center py-8">No entries yet. Your first moment of resilience will appear here, encrypted on this device only.</p>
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
                  {entry.resilienceExperience && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Experience:</span> {entry.resilienceExperience}</p>
                  )}
                  {entry.howYouBouncedBackOrAdapted && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Bounced back by:</span> {entry.howYouBouncedBackOrAdapted}</p>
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
