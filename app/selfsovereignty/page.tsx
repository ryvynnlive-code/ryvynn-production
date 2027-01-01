'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_SOVEREIGNTY_KEY = 'nxx-private-selfsovereignty-encrypted';

interface SelfSovereigntyEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  howIClaimedOrExercisedMySovereignty: string;
  whatSovereigntyLookedLike: string;
  externalOrInternalPressure: string;
  intensityOfSovereignty: string;
  whatHelpedClaimOrHoldIt: string;
  barriersOrInternalConflict: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrSenseOfAgency: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Sovereignty & Claiming My Inner Authority vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfSovereigntyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfSovereigntyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    howIClaimedOrExercisedMySovereignty: '',
    whatSovereigntyLookedLike: '',
    externalOrInternalPressure: '',
    intensityOfSovereignty: '',
    whatHelpedClaimOrHoldIt: '',
    barriersOrInternalConflict: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrSenseOfAgency: '',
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
        const raw = localStorage.getItem(SELF_SOVEREIGNTY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfsovereignty entries', e);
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
      const newEntry: SelfSovereigntyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_SOVEREIGNTY_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        howIClaimedOrExercisedMySovereignty: '',
        whatSovereigntyLookedLike: '',
        externalOrInternalPressure: '',
        intensityOfSovereignty: '',
        whatHelpedClaimOrHoldIt: '',
        barriersOrInternalConflict: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrSenseOfAgency: '',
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
          Moments of Self-Sovereignty & Claiming My Inner Authority
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice and honor the moments when you claim your inner authority, make choices from your own center, and stand in your sovereignty—even when external or internal pressures pull otherwise.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-6 mb-10">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of self-sovereignty"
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
              placeholder="What was the situation or context?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I claimed or exercised my sovereignty</label>
            <textarea
              name="howIClaimedOrExercisedMySovereignty"
              value={form.howIClaimedOrExercisedMySovereignty}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you claim your authority or choose from your own center?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What sovereignty looked like</label>
            <textarea
              name="whatSovereigntyLookedLike"
              value={form.whatSovereigntyLookedLike}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What choice, boundary, words, or action demonstrated your inner authority?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">External or internal pressure</label>
            <textarea
              name="externalOrInternalPressure"
              value={form.externalOrInternalPressure}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What external demands or internal voices pulled against your sovereignty?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Intensity of sovereignty (1-10)</label>
              <input
                type="text"
                name="intensityOfSovereignty"
                value={form.intensityOfSovereignty}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="e.g., 6 or 5 → 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">What helped claim or hold it</label>
              <input
                type="text"
                name="whatHelpedClaimOrHoldIt"
                value={form.whatHelpedClaimOrHoldIt}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What supported you in standing in your authority?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or internal conflict</label>
            <textarea
              name="barriersOrInternalConflict"
              value={form.barriersOrInternalConflict}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it hard to claim or hold your sovereignty?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Body sensations</label>
              <textarea
                name="bodySensations"
                value={form.bodySensations}
                onChange={handleChange}
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What did you notice in your body?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Emotions present</label>
              <textarea
                name="emotionsPresent"
                value={form.emotionsPresent}
                onChange={handleChange}
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What emotions were present?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or sense of agency</label>
            <textarea
              name="afterEffectOrSenseOfAgency"
              value={form.afterEffectOrSenseOfAgency}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did it feel afterward? Any increase in agency or self-trust?"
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
              placeholder="A kind note to yourself about this moment of claiming authority"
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
              placeholder="What are you taking from this moment of self-sovereignty?"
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
              placeholder="Any additional notes (optional)"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>

          {message && (
            <p className={`text-sm text-center ${message.includes('Could not') ? 'text-red-400' : 'text-green-400'}`}>
              {message}
            </p>
          )}
        </form>

        {entries.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-cyan-300">Your private moments</h2>
            {entries.map((entry) => (
              <div key={entry.id} className="border border-gray-800 rounded-xl p-5 bg-gray-950/50">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-white">{entry.title || 'Untitled moment'}</h3>
                  <span className="text-xs text-gray-500">{entry.date}</span>
                </div>
                {entry.situationOrContext && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Context:</span> {entry.situationOrContext}</p>
                )}
                {entry.howIClaimedOrExercisedMySovereignty && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">How I claimed it:</span> {entry.howIClaimedOrExercisedMySovereignty}</p>
                )}
                {entry.whatSovereigntyLookedLike && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">What it looked like:</span> {entry.whatSovereigntyLookedLike}</p>
                )}
                {entry.externalOrInternalPressure && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Pressure:</span> {entry.externalOrInternalPressure}</p>
                )}
                {entry.intensityOfSovereignty && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Intensity:</span> {entry.intensityOfSovereignty}</p>
                )}
                {entry.whatHelpedClaimOrHoldIt && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">What helped:</span> {entry.whatHelpedClaimOrHoldIt}</p>
                )}
                {entry.barriersOrInternalConflict && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Barriers:</span> {entry.barriersOrInternalConflict}</p>
                )}
                {entry.bodySensations && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>
                )}
                {entry.emotionsPresent && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotionsPresent}</p>
                )}
                {entry.afterEffectOrSenseOfAgency && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">After-effect:</span> {entry.afterEffectOrSenseOfAgency}</p>
                )}
                {entry.selfCompassionNote && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                )}
                {entry.notes && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
