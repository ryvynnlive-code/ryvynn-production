'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_REASSURANCE_KEY = 'nxx-private-selfreassurance-encrypted';

interface SelfReassuranceEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltDifficultOrUncertain: string;
  reassuranceIOfferedMyself: string;
  howISpokeToMyself: string;
  bodySensations: string;
  emotionsPresent: string;
  intensityOfReassurance: string;
  whatHelpedTheReassuranceLand: string;
  barriersOrDoubt: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Reassurance & Inner Soothing Voice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfReassurancePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfReassuranceEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltDifficultOrUncertain: '',
    reassuranceIOfferedMyself: '',
    howISpokeToMyself: '',
    bodySensations: '',
    emotionsPresent: '',
    intensityOfReassurance: '',
    whatHelpedTheReassuranceLand: '',
    barriersOrDoubt: '',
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
        const raw = localStorage.getItem(SELF_REASSURANCE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfreassurance entries', e);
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
      const newEntry: SelfReassuranceEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_REASSURANCE_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltDifficultOrUncertain: '',
        reassuranceIOfferedMyself: '',
        howISpokeToMyself: '',
        bodySensations: '',
        emotionsPresent: '',
        intensityOfReassurance: '',
        whatHelpedTheReassuranceLand: '',
        barriersOrDoubt: '',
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
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
            ← Back to Sanctuary
          </Link>
        </div>

        <PrivacyAssurance />

        <h1 className="text-3xl font-serif mb-2">Moments of Self-Reassurance & Inner Soothing Voice</h1>
        <p className="text-muted mb-6">
          A private, device-only space to notice and honor moments when you offered yourself reassurance, a gentle inner voice, or soothing words in times of difficulty, uncertainty, or distress.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 bg-card/50 p-6 rounded-lg border">
          <div>
            <label className="block text-sm font-medium mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="A short name for this moment"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Situation or context</label>
            <textarea
              name="situationOrContext"
              value={form.situationOrContext}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What was happening when you needed reassurance?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What felt difficult or uncertain</label>
            <textarea
              name="whatFeltDifficultOrUncertain"
              value={form.whatFeltDifficultOrUncertain}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="The worry, fear, doubt, or pain that called for comfort"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reassurance I offered myself</label>
            <textarea
              name="reassuranceIOfferedMyself"
              value={form.reassuranceIOfferedMyself}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="The words, phrases, or messages you spoke to yourself"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How I spoke to myself</label>
            <textarea
              name="howISpokeToMyself"
              value={form.howISpokeToMyself}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Tone, pace, or quality of the inner voice (gentle, firm, warm…)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Body sensations</label>
            <textarea
              name="bodySensations"
              value={form.bodySensations}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Where and how you felt the reassurance in your body"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Emotions present</label>
            <textarea
              name="emotionsPresent"
              value={form.emotionsPresent}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Feelings before, during, or after the reassurance"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of reassurance (1–10)</label>
            <input
              type="text"
              name="intensityOfReassurance"
              value={form.intensityOfReassurance}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="How fully did the reassurance land or soothe?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What helped the reassurance land</label>
            <textarea
              name="whatHelpedTheReassuranceLand"
              value={form.whatHelpedTheReassuranceLand}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Supports, practices, or conditions that made it easier to receive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Barriers or doubt</label>
            <textarea
              name="barriersOrDoubt"
              value={form.barriersOrDoubt}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Any resistance, skepticism, or old voices that made it harder (optional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">After-effect or insight</label>
            <textarea
              name="afterEffectOrInsight"
              value={form.afterEffectOrInsight}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What shifted or what you learned from offering yourself this voice"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Self-compassion note</label>
            <textarea
              name="selfCompassionNote"
              value={form.selfCompassionNote}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="A kind word to yourself about this moment of self-reassurance"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-white font-medium rounded hover:opacity-90 disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>
          {message && <p className="text-sm text-center mt-2">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-serif mb-4">Your private entries</h2>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-card/30 p-4 rounded border text-sm">
                  <div className="flex justify-between text-muted mb-1">
                    <span>{entry.date}</span>
                    {entry.intensityOfReassurance && <span>Reassurance: {entry.intensityOfReassurance}</span>}
                  </div>
                  {entry.title && <p className="font-medium">{entry.title}</p>}
                  {entry.reassuranceIOfferedMyself && (
                    <p className="mt-1"><span className="text-muted">Reassurance:</span> {entry.reassuranceIOfferedMyself}</p>
                  )}
                  {entry.howISpokeToMyself && (
                    <p className="mt-1"><span className="text-muted">Inner voice:</span> {entry.howISpokeToMyself}</p>
                  )}
                  {entry.reflection && (
                    <p className="mt-1 italic">{entry.reflection}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
