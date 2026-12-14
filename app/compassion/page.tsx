'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COMPASSION_KEY = 'nxx-private-compassion-encrypted';

interface CriticalThought {
  id: string;
  thought: string;
  intensity: number;
  context: string;
  date: string;
}

interface CompassionateReframe {
  id: string;
  originalThoughtId?: string;
  reframe: string;
  date: string;
}

interface Affirmation {
  id: string;
  text: string;
  date: string;
}

interface Reflection {
  id: string;
  date: string;
  note: string;
}

interface CompassionData {
  criticalThoughts: CriticalThought[];
  reframes: CompassionateReframe[];
  affirmations: Affirmation[];
  reflections: Reflection[];
}

const SUGGESTED_AFFIRMATIONS = [
  'I am worthy of kindness, especially from myself.',
  'It is okay to struggle. I can meet this moment with gentleness.',
  'I am doing the best I can with what I have right now.',
  'My worth is not defined by my productivity or perfection.',
  'I can hold space for both pain and progress.',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Compassion vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCompassionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<CompassionData>({
    criticalThoughts: [],
    reframes: [],
    affirmations: [],
    reflections: [],
  });
  const [newThought, setNewThought] = useState({ thought: '', intensity: 5, context: '' });
  const [newReframe, setNewReframe] = useState('');
  const [newAffirmation, setNewAffirmation] = useState('');
  const [newReflection, setNewReflection] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function load() {
      const pass = getOrSetPassphrase();
      if (!pass) {
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(COMPASSION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted) as CompassionData;
            setData({
              criticalThoughts: parsed.criticalThoughts || [],
              reframes: parsed.reframes || [],
              affirmations: parsed.affirmations || [],
              reflections: parsed.reflections || [],
            });
          }
        }
      } catch (e) {
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    if (user) load();
  }, [user]);

  async function saveData(updated: CompassionData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(COMPASSION_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 2000);
    } catch (e) {
      setMessage('Save failed.');
    }
    setSaving(false);
  }

  function addThought() {
    if (!newThought.thought.trim()) return;
    const entry: CriticalThought = {
      id: crypto.randomUUID(),
      thought: newThought.thought.trim(),
      intensity: newThought.intensity,
      context: newThought.context.trim(),
      date: new Date().toISOString(),
    };
    saveData({ ...data, criticalThoughts: [entry, ...data.criticalThoughts] });
    setNewThought({ thought: '', intensity: 5, context: '' });
  }

  function addReframe() {
    if (!newReframe.trim()) return;
    const entry: CompassionateReframe = {
      id: crypto.randomUUID(),
      reframe: newReframe.trim(),
      date: new Date().toISOString(),
    };
    saveData({ ...data, reframes: [entry, ...data.reframes] });
    setNewReframe('');
  }

  function addAffirmation() {
    if (!newAffirmation.trim()) return;
    const entry: Affirmation = {
      id: crypto.randomUUID(),
      text: newAffirmation.trim(),
      date: new Date().toISOString(),
    };
    saveData({ ...data, affirmations: [entry, ...data.affirmations] });
    setNewAffirmation('');
  }

  function addReflection() {
    if (!newReflection.trim()) return;
    const entry: Reflection = {
      id: crypto.randomUUID(),
      note: newReflection.trim(),
      date: new Date().toISOString(),
    };
    saveData({ ...data, reflections: [entry, ...data.reflections] });
    setNewReflection('');
  }

  function deleteItem(type: keyof CompassionData, id: string) {
    const updated = {
      ...data,
      [type]: (data[type] as any[]).filter((item) => item.id !== id),
    };
    saveData(updated);
  }

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading your private vault...</div>;
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-indigo-400 hover:text-indigo-300 text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-light mt-2">Self-Compassion Vault</h1>
          <p className="text-slate-400 mt-1">
            A private space to meet self-criticism with kindness. Everything stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="my-4 p-3 rounded bg-indigo-950/50 border border-indigo-800 text-sm">{message}</div>
        )}

        {/* Quick Self-Compassion Prompt */}
        <section className="mb-8 p-4 rounded-lg bg-slate-900/50 border border-slate-800">
          <h2 className="text-lg font-medium mb-2">Self-Compassion Break</h2>
          <p className="text-sm text-slate-400 mb-3">
            Pause. Acknowledge the difficulty. Offer yourself the same kindness you would give a friend.
          </p>
          <button
            onClick={() => setNewAffirmation(SUGGESTED_AFFIRMATIONS[Math.floor(Math.random() * SUGGESTED_AFFIRMATIONS.length)])}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Suggest a gentle affirmation →
          </button>
        </section>

        {/* Critical Thoughts */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Self-Critical Thoughts</h2>
          <div className="space-y-2 mb-4">
            <textarea
              value={newThought.thought}
              onChange={(e) => setNewThought({ ...newThought, thought: e.target.value })}
              placeholder="What is the critical thought?"
              className="w-full p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={10}
                value={newThought.intensity}
                onChange={(e) => setNewThought({ ...newThought, intensity: Number(e.target.value) })}
                className="w-20 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
                title="Intensity 1-10"
              />
              <input
                value={newThought.context}
                onChange={(e) => setNewThought({ ...newThought, context: e.target.value })}
                placeholder="Context (optional)"
                className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              />
              <button onClick={addThought} disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm">
                Add
              </button>
            </div>
          </div>
          <ul className="space-y-2">
            {data.criticalThoughts.map((t) => (
              <li key={t.id} className="p-3 rounded bg-slate-900/70 border border-slate-800 text-sm flex justify-between">
                <div>
                  <div className="font-medium">{t.thought}</div>
                  <div className="text-slate-400 text-xs mt-1">
                    Intensity {t.intensity}/10 {t.context && `· ${t.context}`} · {new Date(t.date).toLocaleDateString()}
                  </div>
                </div>
                <button onClick={() => deleteItem('criticalThoughts', t.id)} className="text-red-400 text-xs hover:text-red-300">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Reframes */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Compassionate Reframes</h2>
          <div className="flex gap-2 mb-4">
            <textarea
              value={newReframe}
              onChange={(e) => setNewReframe(e.target.value)}
              placeholder="How would you respond to a friend in this situation?"
              className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <button onClick={addReframe} disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm self-end">
              Add
            </button>
          </div>
          <ul className="space-y-2">
            {data.reframes.map((r) => (
              <li key={r.id} className="p-3 rounded bg-slate-900/70 border border-slate-800 text-sm flex justify-between">
                <div>
                  <div>{r.reframe}</div>
                  <div className="text-slate-400 text-xs mt-1">{new Date(r.date).toLocaleDateString()}</div>
                </div>
                <button onClick={() => deleteItem('reframes', r.id)} className="text-red-400 text-xs hover:text-red-300">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Affirmations */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Personal Affirmations</h2>
          <div className="flex gap-2 mb-4">
            <input
              value={newAffirmation}
              onChange={(e) => setNewAffirmation(e.target.value)}
              placeholder="A kind statement to yourself"
              className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
            />
            <button onClick={addAffirmation} disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm">
              Add
            </button>
          </div>
          <ul className="space-y-2">
            {data.affirmations.map((a) => (
              <li key={a.id} className="p-3 rounded bg-slate-900/70 border border-slate-800 text-sm flex justify-between">
                <div>
                  <div>{a.text}</div>
                  <div className="text-slate-400 text-xs mt-1">{new Date(a.date).toLocaleDateString()}</div>
                </div>
                <button onClick={() => deleteItem('affirmations', a.id)} className="text-red-400 text-xs hover:text-red-300">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Reflections */}
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-3">Reflections</h2>
          <div className="flex gap-2 mb-4">
            <textarea
              value={newReflection}
              onChange={(e) => setNewReflection(e.target.value)}
              placeholder="What did you notice? How did it feel to practice kindness?"
              className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-sm"
              rows={2}
            />
            <button onClick={addReflection} disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm self-end">
              Add
            </button>
          </div>
          <ul className="space-y-2">
            {data.reflections.map((r) => (
              <li key={r.id} className="p-3 rounded bg-slate-900/70 border border-slate-800 text-sm flex justify-between">
                <div>
                  <div>{r.note}</div>
                  <div className="text-slate-400 text-xs mt-1">{new Date(r.date).toLocaleDateString()}</div>
                </div>
                <button onClick={() => deleteItem('reflections', r.id)} className="text-red-400 text-xs hover:text-red-300">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
