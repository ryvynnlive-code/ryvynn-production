'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_GRATITUDE_KEY = 'nxx-private-selfgratitude-encrypted';

interface SelfGratitudeEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIAmGratefulForInMyself: string;
  effortOrQualityIAppreciate: string;
  howIThankedOrAcknowledgedMyself: string;
  intensityOfGratitude: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelpedMeFeelGratitude: string;
  barriersOrResistance: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Gratitude & Thanking My Own Efforts vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfGratitudePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfGratitudeEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIAmGratefulForInMyself: '',
    effortOrQualityIAppreciate: '',
    howIThankedOrAcknowledgedMyself: '',
    intensityOfGratitude: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelpedMeFeelGratitude: '',
    barriersOrResistance: '',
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
        const raw = localStorage.getItem(SELF_GRATITUDE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfgratitude entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required to save privately on this device.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: SelfGratitudeEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_GRATITUDE_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatIAmGratefulForInMyself: '',
        effortOrQualityIAppreciate: '',
        howIThankedOrAcknowledgedMyself: '',
        intensityOfGratitude: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelpedMeFeelGratitude: '',
        barriersOrResistance: '',
        afterEffectOrInsight: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Saved privately on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Unable to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-stone-600">Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-amber-50/30 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-amber-700 hover:text-amber-900">
            ← Back to Sanctuary
          </Link>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-stone-200/60 p-6 md:p-8">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-serif text-stone-800 mb-2">
              Moments of Self-Gratitude & Thanking My Own Efforts
            </h1>
            <p className="text-stone-600 text-sm md:text-base">
              A private space to notice and thank yourself for effort, presence, resilience, or simple being. Everything stays encrypted on this device only.
            </p>
          </div>

          <PrivacyAssurance className="mb-6" />

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Title (optional)</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="A short name for this moment"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Situation or context</label>
              <textarea
                name="situationOrContext"
                value={form.situationOrContext}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="What was happening when you noticed something to thank yourself for?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">What I am grateful for in myself</label>
              <textarea
                name="whatIAmGratefulForInMyself"
                value={form.whatIAmGratefulForInMyself}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="The quality, effort, presence, or way of being you appreciate"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Effort or quality I appreciate</label>
              <textarea
                name="effortOrQualityIAppreciate"
                value={form.effortOrQualityIAppreciate}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Specific effort, skill, or quality you want to thank"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">How I thanked or acknowledged myself</label>
              <textarea
                name="howIThankedOrAcknowledgedMyself"
                value={form.howIThankedOrAcknowledgedMyself}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Words, gesture, pause, or internal message of thanks"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Intensity of gratitude (1–10)</label>
                <input
                  type="text"
                  name="intensityOfGratitude"
                  value={form.intensityOfGratitude}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  placeholder="1–10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Body sensations</label>
                <input
                  type="text"
                  name="bodySensations"
                  value={form.bodySensations}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  placeholder="Warmth, openness, tension, etc."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Emotions present</label>
              <textarea
                name="emotionsPresent"
                value={form.emotionsPresent}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Tenderness, pride, softness, resistance…"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">What helped me feel gratitude toward myself</label>
              <textarea
                name="whatHelpedMeFeelGratitude"
                value={form.whatHelpedMeFeelGratitude}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="A pause, memory, practice, or simple noticing"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Barriers or resistance (optional)</label>
              <textarea
                name="barriersOrResistance"
                value={form.barriersOrResistance}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Any part that found it hard to thank yourself"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">After-effect or insight</label>
              <textarea
                name="afterEffectOrInsight"
                value={form.afterEffectOrInsight}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="What shifted, if anything, after thanking yourself"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Self-compassion note</label>
              <textarea
                name="selfCompassionNote"
                value={form.selfCompassionNote}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="A kind word to yourself about this practice"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Reflection</label>
              <textarea
                name="reflection"
                value={form.reflection}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Anything else you want to hold from this moment"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                placeholder="Additional private notes"
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-60 transition-colors"
              >
                {saving ? 'Saving…' : 'Save privately'}
              </button>
              {message && <p className="text-sm text-stone-600">{message}</p>}
            </div>
          </form>

          {entries.length > 0 && (
            <div className="mt-10 border-t border-stone-200 pt-6">
              <h2 className="text-lg font-serif text-stone-800 mb-4">Recent entries</h2>
              <div className="space-y-4">
                {entries.slice(0, 8).map((entry) => (
                  <div key={entry.id} className="bg-stone-50 rounded-lg p-4 border border-stone-200/70">
                    <div className="flex justify-between text-xs text-stone-500 mb-1">
                      <span>{entry.date}</span>
                      {entry.intensityOfGratitude && <span>Intensity: {entry.intensityOfGratitude}</span>}
                    </div>
                    {entry.title && <p className="font-medium text-stone-800">{entry.title}</p>}
                    {entry.whatIAmGratefulForInMyself && (
                      <p className="text-sm text-stone-700 mt-1 line-clamp-2">{entry.whatIAmGratefulForInMyself}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
