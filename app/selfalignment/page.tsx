'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_ALIGNMENT_KEY = 'nxx-private-selfalignment-encrypted';

interface SelfAlignmentEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltAlignedOrCongruent: string;
  valuesOrTruthHonored: string;
  howAlignmentShowedUp: string;
  intensityOfAlignment: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheAlignment: string;
  anyTensionOrCompromise: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Alignment & Congruence vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfAlignmentPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfAlignmentEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltAlignedOrCongruent: '',
    valuesOrTruthHonored: '',
    howAlignmentShowedUp: '',
    intensityOfAlignment: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheAlignment: '',
    anyTensionOrCompromise: '',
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
        const raw = localStorage.getItem(SELF_ALIGNMENT_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfalignment entries', e);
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
      const newEntry: SelfAlignmentEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_ALIGNMENT_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltAlignedOrCongruent: '',
        valuesOrTruthHonored: '',
        howAlignmentShowedUp: '',
        intensityOfAlignment: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheAlignment: '',
        anyTensionOrCompromise: '',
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
          <h1 className="text-3xl font-serif mt-2">Moments of Self-Alignment & Congruence</h1>
          <p className="text-muted mt-2">
            A private space to notice and honor times when your actions, words, and choices were aligned with your values, truth, and inner knowing.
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
              placeholder="What was happening?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What felt aligned or congruent</label>
            <textarea
              name="whatFeltAlignedOrCongruent"
              value={form.whatFeltAlignedOrCongruent}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Describe the sense of alignment or rightness"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Values or truth honored</label>
            <textarea
              name="valuesOrTruthHonored"
              value={form.valuesOrTruthHonored}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Which values, needs, or inner truth were being honored?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How alignment showed up</label>
            <textarea
              name="howAlignmentShowedUp"
              value={form.howAlignmentShowedUp}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Actions, words, boundaries, or choices that reflected it"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of alignment (1–10)</label>
            <input
              type="text"
              name="intensityOfAlignment"
              value={form.intensityOfAlignment}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="e.g. 7"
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
            <label className="block text-sm font-medium mb-1">What supported the alignment</label>
            <textarea
              name="whatSupportedTheAlignment"
              value={form.whatSupportedTheAlignment}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Internal or external supports"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Any tension or compromise (optional)</label>
            <textarea
              name="anyTensionOrCompromise"
              value={form.anyTensionOrCompromise}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="If present, what was the cost or friction?"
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
              placeholder="A kind word to yourself about this"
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
                    {entry.intensityOfAlignment && <span>Alignment: {entry.intensityOfAlignment}/10</span>}
                  </div>
                  {entry.title && <h3 className="font-medium">{entry.title}</h3>}
                  {entry.whatFeltAlignedOrCongruent && (
                    <p className="mt-2 text-sm">{entry.whatFeltAlignedOrCongruent}</p>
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
