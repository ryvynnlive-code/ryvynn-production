'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_PRIDE_KEY = 'nxx-private-selfpride-encrypted';

interface SelfPrideEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIAccomplishedOrGrew: string;
  effortOrCourageInvolved: string;
  howIAcknowledgedMyself: string;
  intensityOfPrideOrSatisfaction: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelpedMeOwnIt: string;
  barriersOrSelfMinimizing: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Pride & Acknowledging My Growth vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfPridePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfPrideEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIAccomplishedOrGrew: '',
    effortOrCourageInvolved: '',
    howIAcknowledgedMyself: '',
    intensityOfPrideOrSatisfaction: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelpedMeOwnIt: '',
    barriersOrSelfMinimizing: '',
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
        const raw = localStorage.getItem(SELF_PRIDE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfpride entries', e);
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
      const newEntry: SelfPrideEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_PRIDE_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatIAccomplishedOrGrew: '',
        effortOrCourageInvolved: '',
        howIAcknowledgedMyself: '',
        intensityOfPrideOrSatisfaction: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelpedMeOwnIt: '',
        barriersOrSelfMinimizing: '',
        afterEffectOrInsight: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Saved privately on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-cyan-400 hover:text-cyan-300 text-sm">
            ← Back to Sanctuary
          </Link>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-2">
          Moments of Self-Pride & Acknowledging My Growth
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice and honor the pride, satisfaction, and growth that arise when you acknowledge your efforts, progress, and capacity.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 mb-12 bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of self-pride"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Situation or context</label>
            <textarea
              name="situationOrContext"
              value={form.situationOrContext}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What was the situation or context of this growth or accomplishment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I accomplished or grew</label>
            <textarea
              name="whatIAccomplishedOrGrew"
              value={form.whatIAccomplishedOrGrew}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did you accomplish, improve, or grow in?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Effort or courage involved</label>
            <textarea
              name="effortOrCourageInvolved"
              value={form.effortOrCourageInvolved}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What effort, courage, or persistence was involved?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I acknowledged myself</label>
            <textarea
              name="howIAcknowledgedMyself"
              value={form.howIAcknowledgedMyself}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you acknowledge, own, or celebrate this for yourself?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Intensity of pride or satisfaction (1-10)</label>
              <input
                type="text"
                name="intensityOfPrideOrSatisfaction"
                value={form.intensityOfPrideOrSatisfaction}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Body sensations</label>
              <input
                type="text"
                name="bodySensations"
                value={form.bodySensations}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What did you notice in your body?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Emotions present</label>
            <input
              type="text"
              name="emotionsPresent"
              value={form.emotionsPresent}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me own it</label>
            <textarea
              name="whatHelpedMeOwnIt"
              value={form.whatHelpedMeOwnIt}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported you in acknowledging or owning this pride?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or self-minimizing</label>
            <textarea
              name="barriersOrSelfMinimizing"
              value={form.barriersOrSelfMinimizing}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any urge to minimize, dismiss, or not claim this?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or insight</label>
            <textarea
              name="afterEffectOrInsight"
              value={form.afterEffectOrInsight}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What shifted or became clearer afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Self-compassion note</label>
            <textarea
              name="selfCompassionNote"
              value={form.selfCompassionNote}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A kind note to yourself about this moment"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any further reflection"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Optional additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>

          {message && <p className="text-center text-sm text-cyan-300 mt-2">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your private entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Your first moment of self-pride will appear here.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-cyan-300">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.situationOrContext && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Context:</span> {entry.situationOrContext}</p>}
                  {entry.whatIAccomplishedOrGrew && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Accomplished/grew:</span> {entry.whatIAccomplishedOrGrew}</p>}
                  {entry.effortOrCourageInvolved && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Effort/courage:</span> {entry.effortOrCourageInvolved}</p>}
                  {entry.howIAcknowledgedMyself && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Acknowledged:</span> {entry.howIAcknowledgedMyself}</p>}
                  {entry.intensityOfPrideOrSatisfaction && <p className="text-sm text-gray-400 mb-1">Intensity of pride/satisfaction: {entry.intensityOfPrideOrSatisfaction}</p>}
                  {entry.bodySensations && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>}
                  {entry.emotionsPresent && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsPresent}</p>}
                  {entry.whatHelpedMeOwnIt && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">What helped own it:</span> {entry.whatHelpedMeOwnIt}</p>}
                  {entry.barriersOrSelfMinimizing && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Barriers/self-minimizing:</span> {entry.barriersOrSelfMinimizing}</p>}
                  {entry.afterEffectOrInsight && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">After-effect/insight:</span> {entry.afterEffectOrInsight}</p>}
                  {entry.selfCompassionNote && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-sm text-gray-400">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
