'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_HOLDING_KEY = 'nxx-private-selfholding-encrypted';

interface SelfHoldingEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltLikeHolding: string;
  howIHeldMyself: string;
  holdingExperience: string;
  intensityOfHolding: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheFeeling: string;
  barriersOrSelfAbandonment: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Holding & Gentle Presence vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfHoldingPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfHoldingEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltLikeHolding: '',
    howIHeldMyself: '',
    holdingExperience: '',
    intensityOfHolding: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheFeeling: '',
    barriersOrSelfAbandonment: '',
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
        const raw = localStorage.getItem(SELF_HOLDING_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfholding entries', e);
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
      const newEntry: SelfHoldingEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_HOLDING_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltLikeHolding: '',
        howIHeldMyself: '',
        holdingExperience: '',
        intensityOfHolding: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheFeeling: '',
        barriersOrSelfAbandonment: '',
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
            ← Back to Dashboard
          </Link>
        </div>

        <h1 className="text-3xl font-serif mb-2">Moments of Self-Holding & Gentle Presence</h1>
        <p className="text-muted mb-6">
          A private, device-only space to notice, name, and honor moments of self-holding, gentle presence, and staying with yourself. Nothing leaves this device.
        </p>

        <PrivacyAssurance />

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
              placeholder="What was happening when you held yourself"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What felt like holding</label>
            <textarea
              name="whatFeltLikeHolding"
              value={form.whatFeltLikeHolding}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="The quality or action that felt like self-holding"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How I held myself</label>
            <textarea
              name="howIHeldMyself"
              value={form.howIHeldMyself}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What you did or offered to stay with yourself"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Holding experience</label>
            <textarea
              name="holdingExperience"
              value={form.holdingExperience}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Describe the felt sense of being held or offering presence"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of holding (1–10)</label>
            <input
              type="text"
              name="intensityOfHolding"
              value={form.intensityOfHolding}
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
              placeholder="What you noticed in your body"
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
              placeholder="Feelings that accompanied this moment"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What supported the feeling</label>
            <textarea
              name="whatSupportedTheFeeling"
              value={form.whatSupportedTheFeeling}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Internal or external supports that helped"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Barriers or self-abandonment</label>
            <textarea
              name="barriersOrSelfAbandonment"
              value={form.barriersOrSelfAbandonment}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Any urge to leave yourself or critical voice that arose"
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
              placeholder="What shifted or became clearer afterward"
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
              placeholder="A kind word to yourself about this moment"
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
                    {entry.intensityOfHolding && <span>Holding: {entry.intensityOfHolding}</span>}
                  </div>
                  {entry.title && <p className="font-medium">{entry.title}</p>}
                  {entry.whatFeltLikeHolding && (
                    <p className="mt-1"><span className="text-muted">Holding:</span> {entry.whatFeltLikeHolding}</p>
                  )}
                  {entry.howIHeldMyself && (
                    <p className="mt-1"><span className="text-muted">How held:</span> {entry.howIHeldMyself}</p>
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
