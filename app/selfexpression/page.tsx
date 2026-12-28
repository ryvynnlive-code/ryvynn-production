'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_EXPRESSION_KEY = 'nxx-private-selfexpression-encrypted';

interface SelfExpressionEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIWantedToExpress: string;
  howIExpressedIt: string;
  whatFeltAuthentic: string;
  intensityOfExpression: string;
  bodySensations: string;
  emotionsPresent: string;
  anyFearOrResistance: string;
  whatSupportedExpression: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Expression & Authentic Voice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfExpressionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfExpressionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIWantedToExpress: '',
    howIExpressedIt: '',
    whatFeltAuthentic: '',
    intensityOfExpression: '',
    bodySensations: '',
    emotionsPresent: '',
    anyFearOrResistance: '',
    whatSupportedExpression: '',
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
        const raw = localStorage.getItem(SELF_EXPRESSION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfexpression entries', e);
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
      const newEntry: SelfExpressionEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_EXPRESSION_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatIWantedToExpress: '',
        howIExpressedIt: '',
        whatFeltAuthentic: '',
        intensityOfExpression: '',
        bodySensations: '',
        emotionsPresent: '',
        anyFearOrResistance: '',
        whatSupportedExpression: '',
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
          <h1 className="text-3xl font-serif mt-2">Moments of Self-Expression & Authentic Voice</h1>
          <p className="text-muted mt-2">
            A private space to record moments when you spoke, created, or showed up as your true self — capturing what felt authentic, what supported the expression, and any resistance that arose.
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
              placeholder="A short name for this moment of expression"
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
              placeholder="What was happening when the desire or opportunity to express arose?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What I wanted to express</label>
            <textarea
              name="whatIWantedToExpress"
              value={form.whatIWantedToExpress}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="The feeling, truth, boundary, creativity, or need you wanted to voice or show"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">How I expressed it</label>
            <textarea
              name="howIExpressedIt"
              value={form.howIExpressedIt}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What you said, did, created, or allowed to be seen"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What felt authentic</label>
            <textarea
              name="whatFeltAuthentic"
              value={form.whatFeltAuthentic}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Which part of the expression felt most like your true voice or self"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Intensity of expression (1–10)</label>
            <input
              type="text"
              name="intensityOfExpression"
              value={form.intensityOfExpression}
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
              placeholder="What you noticed in your body before, during, or after"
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
            <label className="block text-sm font-medium mb-1">Any fear or resistance</label>
            <textarea
              name="anyFearOrResistance"
              value={form.anyFearOrResistance}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="What made it hard or what part of you held back"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What supported the expression</label>
            <textarea
              name="whatSupportedExpression"
              value={form.whatSupportedExpression}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 bg-background border rounded"
              placeholder="Safety, practice, values, relationship, or inner resource that helped"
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
              placeholder="How it felt afterward, any shift or learning"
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
                    {entry.intensityOfExpression && <span>Intensity: {entry.intensityOfExpression}</span>}
                  </div>
                  {entry.title && <p className="font-medium">{entry.title}</p>}
                  {entry.whatIWantedToExpress && (
                    <p className="mt-1"><span className="text-muted">Wanted to express:</span> {entry.whatIWantedToExpress}</p>
                  )}
                  {entry.howIExpressedIt && (
                    <p className="mt-1"><span className="text-muted">How expressed:</span> {entry.howIExpressedIt}</p>
                  )}
                  {entry.whatFeltAuthentic && (
                    <p className="mt-1"><span className="text-muted">Felt authentic:</span> {entry.whatFeltAuthentic}</p>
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
