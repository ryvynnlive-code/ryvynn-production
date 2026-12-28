'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_CELEBRATION_KEY = 'nxx-private-selfcelebration-encrypted';

interface SelfCelebrationEntry {
  id: string;
  date: string;
  title: string;
  whatIAmCelebrating: string;
  whyItMatters: string;
  howICelebratedOrMarkedIt: string;
  intensityOfPrideOrJoy: string;
  bodySensations: string;
  emotionsPresent: string;
  anyResistanceOrDifficultyCelebrating: string;
  whatSupportedAllowingCelebration: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Celebration & Honoring Wins vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfCelebrationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfCelebrationEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    whatIAmCelebrating: '',
    whyItMatters: '',
    howICelebratedOrMarkedIt: '',
    intensityOfPrideOrJoy: '',
    bodySensations: '',
    emotionsPresent: '',
    anyResistanceOrDifficultyCelebrating: '',
    whatSupportedAllowingCelebration: '',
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
        const raw = localStorage.getItem(SELF_CELEBRATION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfcelebration entries', e);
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
      const newEntry: SelfCelebrationEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_CELEBRATION_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        whatIAmCelebrating: '',
        whyItMatters: '',
        howICelebratedOrMarkedIt: '',
        intensityOfPrideOrJoy: '',
        bodySensations: '',
        emotionsPresent: '',
        anyResistanceOrDifficultyCelebrating: '',
        whatSupportedAllowingCelebration: '',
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
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-serif mt-2">Moments of Self-Celebration & Honoring Wins</h1>
          <p className="text-muted mt-2">
            A private space to notice, name, and honor the things you have done, become, or survived that deserve recognition — even the quiet ones.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 mt-6 bg-card/20 p-6 rounded-lg border">
          <div>
            <label className="block text-sm font-medium mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="A short name for this moment of celebration"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What I am celebrating</label>
            <textarea
              name="whatIAmCelebrating"
              value={form.whatIAmCelebrating}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="The win, effort, boundary, survival, kindness, skill, or progress you are acknowledging"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Why it matters</label>
            <textarea
              name="whyItMatters"
              value={form.whyItMatters}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Why this is meaningful to you, even if small or internal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How I celebrated or marked it</label>
            <textarea
              name="howICelebratedOrMarkedIt"
              value={form.howICelebratedOrMarkedIt}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What you did (or allowed yourself) to mark or receive this recognition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of pride or joy (1–10)</label>
            <input
              type="text"
              name="intensityOfPrideOrJoy"
              value={form.intensityOfPrideOrJoy}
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
              placeholder="What you notice in your body as you acknowledge this"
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
              placeholder="Pride, relief, warmth, awkwardness, joy, tenderness, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Any resistance or difficulty celebrating</label>
            <textarea
              name="anyResistanceOrDifficultyCelebrating"
              value={form.anyResistanceOrDifficultyCelebrating}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What made it hard to receive or claim this (if anything)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What supported allowing celebration</label>
            <textarea
              name="whatSupportedAllowingCelebration"
              value={form.whatSupportedAllowingCelebration}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What helped you stay with or receive the acknowledgment"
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
              placeholder="How it feels or what shifted after honoring this"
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
                    {entry.intensityOfPrideOrJoy && <span>Pride/Joy: {entry.intensityOfPrideOrJoy}</span>}
                  </div>
                  {entry.title && <p className="font-medium">{entry.title}</p>}
                  {entry.whatIAmCelebrating && (
                    <p className="mt-1"><span className="text-muted">Celebrating:</span> {entry.whatIAmCelebrating}</p>
                  )}
                  {entry.whyItMatters && (
                    <p className="mt-1"><span className="text-muted">Why it matters:</span> {entry.whyItMatters}</p>
                  )}
                  {entry.howICelebratedOrMarkedIt && (
                    <p className="mt-1"><span className="text-muted">How marked:</span> {entry.howICelebratedOrMarkedIt}</p>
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
