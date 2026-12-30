'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_INTEGRITY_KEY = 'nxx-private-selfintegrity-encrypted';

interface SelfIntegrityEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  valueOrPromiseInvolved: string;
  howIActedWithIntegrity: string;
  whatIKeptOrHonored: string;
  intensityOfIntegrityOrAlignment: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelpedMeStayTrue: string;
  barriersOrTemptationsToCompromise: string;
  outcomeOrAfterEffect: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Integrity & Keeping Promises to Myself vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfIntegrityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfIntegrityEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    valueOrPromiseInvolved: '',
    howIActedWithIntegrity: '',
    whatIKeptOrHonored: '',
    intensityOfIntegrityOrAlignment: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelpedMeStayTrue: '',
    barriersOrTemptationsToCompromise: '',
    outcomeOrAfterEffect: '',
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
        const raw = localStorage.getItem(SELF_INTEGRITY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfintegrity entries', e);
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
      const newEntry: SelfIntegrityEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_ADVOCACY_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        valueOrPromiseInvolved: '',
        howIActedWithIntegrity: '',
        whatIKeptOrHonored: '',
        intensityOfIntegrityOrAlignment: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelpedMeStayTrue: '',
        barriersOrTemptationsToCompromise: '',
        outcomeOrAfterEffect: '',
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
          Moments of Self-Integrity & Keeping Promises to Myself
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice and honor moments when you acted in alignment with your values or kept a promise to yourself. Nothing is stored on any server.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-10">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of self-integrity"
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
              placeholder="What was the situation or context when integrity or a promise to yourself came into play?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Value or promise involved</label>
            <textarea
              name="valueOrPromiseInvolved"
              value={form.valueOrPromiseInvolved}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Which value, principle, or promise to yourself was involved?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I acted with integrity</label>
            <textarea
              name="howIActedWithIntegrity"
              value={form.howIActedWithIntegrity}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you act with integrity or keep your word in the moment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I kept or honored</label>
            <textarea
              name="whatIKeptOrHonored"
              value={form.whatIKeptOrHonored}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What specifically did you keep, honor, or follow through on?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Body sensations</label>
              <input
                type="text"
                name="bodySensations"
                value={form.bodySensations}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What did you notice in your body as you acted with integrity?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Emotions present</label>
              <input
                type="text"
                name="emotionsPresent"
                value={form.emotionsPresent}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What feelings accompanied this moment of integrity or alignment?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of integrity or alignment (1–10)</label>
            <input
              type="text"
              name="intensityOfIntegrityOrAlignment"
              value={form.intensityOfIntegrityOrAlignment}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How strongly did the sense of integrity or alignment feel (1–10)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me stay true</label>
            <textarea
              name="whatHelpedMeStayTrue"
              value={form.whatHelpedMeStayTrue}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported you in staying true to your values or promise?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or temptations to compromise</label>
            <textarea
              name="barriersOrTemptationsToCompromise"
              value={form.barriersOrTemptationsToCompromise}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it tempting to compromise or break your word?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Outcome or after-effect</label>
            <textarea
              name="outcomeOrAfterEffect"
              value={form.outcomeOrAfterEffect}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What happened after you acted with integrity? How did it land?"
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
              placeholder="A kind note to yourself about this moment of acting with integrity"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What do you want to remember about this moment of integrity and keeping your word to yourself?"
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
              placeholder="Anything else you want to keep private here"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>
          {message && <p className="text-sm text-center text-cyan-300 mt-2">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-200">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of self-integrity will appear here — only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.situationOrContext && <p className="mb-1"><span className="text-gray-400">Context:</span> {entry.situationOrContext}</p>}
                  {entry.valueOrPromiseInvolved && <p className="mb-1"><span className="text-gray-400">Value/promise:</span> {entry.valueOrPromiseInvolved}</p>}
                  {entry.howIActedWithIntegrity && <p className="mb-1"><span className="text-gray-400">How I acted with integrity:</span> {entry.howIActedWithIntegrity}</p>}
                  {entry.whatIKeptOrHonored && <p className="mb-1"><span className="text-gray-400">What I kept/honored:</span> {entry.whatIKeptOrHonored}</p>}
                  {entry.intensityOfIntegrityOrAlignment && <p className="mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityOfIntegrityOrAlignment}</p>}
                  {entry.bodySensations && <p className="mb-1"><span className="text-gray-400">Body:</span> {entry.bodySensations}</p>}
                  {entry.emotionsPresent && <p className="mb-1"><span className="text-gray-400">Emotions:</span> {entry.emotionsPresent}</p>}
                  {entry.whatHelpedMeStayTrue && <p className="mb-1"><span className="text-gray-400">What helped me stay true:</span> {entry.whatHelpedMeStayTrue}</p>}
                  {entry.barriersOrTemptationsToCompromise && <p className="mb-1"><span className="text-gray-400">Barriers/temptations:</span> {entry.barriersOrTemptationsToCompromise}</p>}
                  {entry.outcomeOrAfterEffect && <p className="mb-1"><span className="text-gray-400">Outcome/after-effect:</span> {entry.outcomeOrAfterEffect}</p>}
                  {entry.selfCompassionNote && <p className="mb-1"><span className="text-gray-400">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                  {entry.reflection && <p className="mb-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-gray-400">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
