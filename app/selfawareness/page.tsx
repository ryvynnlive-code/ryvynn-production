'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_AWARENESS_KEY = 'nxx-private-selfawareness-encrypted';

interface SelfAwarenessEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatINoticedOrBecameAwareOf: string;
  insightOrRealization: string;
  howAwarenessShowedUp: string;
  intensityOfInsight: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheAwareness: string;
  anyResistanceOrDifficulty: string;
  afterEffectOrIntegration: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Awareness & Insight vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfAwarenessPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfAwarenessEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatINoticedOrBecameAwareOf: '',
    insightOrRealization: '',
    howAwarenessShowedUp: '',
    intensityOfInsight: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheAwareness: '',
    anyResistanceOrDifficulty: '',
    afterEffectOrIntegration: '',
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
        const raw = localStorage.getItem(SELF_AWARENESS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfawareness entries', e);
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
      const newEntry: SelfAwarenessEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_AWARENESS_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatINoticedOrBecameAwareOf: '',
        insightOrRealization: '',
        howAwarenessShowedUp: '',
        intensityOfInsight: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheAwareness: '',
        anyResistanceOrDifficulty: '',
        afterEffectOrIntegration: '',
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
      <div className="min-h-screen flex items-center justify-center bg-sanctuary">
        <p className="text-muted">Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-sanctuary text-foreground">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-serif mt-2">Moments of Self-Awareness & Insight</h1>
          <p className="text-muted mt-2">
            A private space to capture moments of noticing, pattern recognition, and insights about yourself, your needs, reactions, or growth edges.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-4 mt-6 bg-card/50 p-6 rounded-lg border">
          <div>
            <label className="block text-sm font-medium mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="A short name for this moment of awareness"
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
              placeholder="What was happening when the awareness arose?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What I noticed or became aware of</label>
            <textarea
              name="whatINoticedOrBecameAwareOf"
              value={form.whatINoticedOrBecameAwareOf}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Describe the noticing — a pattern, reaction, need, thought, or sensation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Insight or realization</label>
            <textarea
              name="insightOrRealization"
              value={form.insightOrRealization}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What became clearer? Any new understanding?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How awareness showed up</label>
            <textarea
              name="howAwarenessShowedUp"
              value={form.howAwarenessShowedUp}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Body signal, thought, emotion, or behavior that brought the noticing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of insight (1–10)</label>
            <input
              type="text"
              name="intensityOfInsight"
              value={form.intensityOfInsight}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="e.g. 6"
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
              placeholder="What did you notice in your body?"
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
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What supported the awareness</label>
            <textarea
              name="whatSupportedTheAwareness"
              value={form.whatSupportedTheAwareness}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Internal or external supports that made noticing possible"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Any resistance or difficulty (optional)</label>
            <textarea
              name="anyResistanceOrDifficulty"
              value={form.anyResistanceOrDifficulty}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="If present, what made it hard to stay with the awareness?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">After-effect or integration</label>
            <textarea
              name="afterEffectOrIntegration"
              value={form.afterEffectOrIntegration}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="How did this awareness settle or begin to integrate?"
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
              placeholder="A kind word to yourself about this noticing"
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
            <label className="block text-sm font-medium mb-1">Additional notes</label>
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
            className="w-full py-3 bg-primary text-primary-foreground rounded font-medium disabled:opacity-50"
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
                <div key={entry.id} className="border rounded p-4 bg-card/30">
                  <div className="flex justify-between text-sm text-muted mb-1">
                    <span>{entry.date}</span>
                    {entry.intensityOfInsight && <span>Insight: {entry.intensityOfInsight}/10</span>}
                  </div>
                  {entry.title && <h3 className="font-medium">{entry.title}</h3>}
                  {entry.whatINoticedOrBecameAwareOf && (
                    <p className="mt-2 text-sm">{entry.whatINoticedOrBecameAwareOf}</p>
                  )}
                  {entry.insightOrRealization && (
                    <p className="mt-2 text-sm">{entry.insightOrRealization}</p>
                  )}
                  {entry.reflection && (
                    <p className="mt-2 text-sm italic text-muted">{entry.reflection}</p>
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
