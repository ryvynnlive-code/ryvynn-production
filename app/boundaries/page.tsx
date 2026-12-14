'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const BOUNDARIES_KEY = 'nxx-private-boundaries-encrypted';

interface Boundary {
  id: string;
  category: string;
  description: string;
  date: string;
}

interface Need {
  id: string;
  category: string;
  description: string;
  status: 'met' | 'partial' | 'unmet' | '';
}

interface Reflection {
  id: string;
  date: string;
  note: string;
}

interface BoundariesData {
  boundaries: Boundary[];
  needs: Need[];
  reflections: Reflection[];
}

const BOUNDARY_CATEGORIES = [
  'Emotional',
  'Physical',
  'Time',
  'Digital',
  'Social',
  'Financial',
  'Work',
  'Family',
  'Self-care',
];

const NEED_CATEGORIES = [
  'Rest',
  'Safety',
  'Connection',
  'Autonomy',
  'Meaning',
  'Nourishment',
  'Movement',
  'Solitude',
  'Support',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Boundaries & Needs vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateBoundariesPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<BoundariesData>({
    boundaries: [],
    needs: [],
    reflections: [],
  });
  const [newBoundary, setNewBoundary] = useState({ category: BOUNDARY_CATEGORIES[0], description: '' });
  const [newNeed, setNewNeed] = useState({ category: NEED_CATEGORIES[0], description: '', status: '' as Need['status'] });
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
    if (authLoading || !user) return;

    const load = async () => {
      try {
        const encrypted = localStorage.getItem(BOUNDARIES_KEY);
        if (!encrypted) {
          setLoading(false);
          return;
        }
        const passphrase = getOrSetPassphrase();
        if (!passphrase) {
          setMessage('Passphrase required to unlock existing data.');
          setLoading(false);
          return;
        }
        const decrypted = await decrypt(encrypted, passphrase);
        const parsed = JSON.parse(decrypted) as BoundariesData;
        setData({
          boundaries: parsed.boundaries || [],
          needs: parsed.needs || [],
          reflections: parsed.reflections || [],
        });
      } catch (err) {
        console.error(err);
        setMessage('Unable to decrypt existing data. You may start fresh.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, authLoading]);

  const saveData = async (toSave: BoundariesData) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase is required to save.');
      return false;
    }
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(toSave), passphrase);
      localStorage.setItem(BOUNDARIES_KEY, encrypted);
      setData(toSave);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
      return true;
    } catch (err) {
      console.error(err);
      setMessage('Save failed.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addBoundary = async () => {
    if (!newBoundary.description.trim()) return;
    const entry: Boundary = {
      id: Date.now().toString(),
      category: newBoundary.category,
      description: newBoundary.description.trim(),
      date: new Date().toLocaleDateString(),
    };
    const updated = { ...data, boundaries: [entry, ...data.boundaries] };
    const ok = await saveData(updated);
    if (ok) setNewBoundary({ ...newBoundary, description: '' });
  };

  const removeBoundary = async (id: string) => {
    const updated = { ...data, boundaries: data.boundaries.filter((b) => b.id !== id) };
    await saveData(updated);
  };

  const addNeed = async () => {
    if (!newNeed.description.trim()) return;
    const entry: Need = {
      id: Date.now().toString(),
      category: newNeed.category,
      description: newNeed.description.trim(),
      status: newNeed.status,
    };
    const updated = { ...data, needs: [entry, ...data.needs] };
    const ok = await saveData(updated);
    if (ok) setNewNeed({ ...newNeed, description: '', status: '' });
  };

  const removeNeed = async (id: string) => {
    const updated = { ...data, needs: data.needs.filter((n) => n.id !== id) };
    await saveData(updated);
  };

  const addReflection = async () => {
    if (!newReflection.trim()) return;
    const entry: Reflection = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      note: newReflection.trim(),
    };
    const updated = { ...data, reflections: [entry, ...data.reflections] };
    const ok = await saveData(updated);
    if (ok) setNewReflection('');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        <header className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Boundaries & Needs</h1>
          <p className="text-gray-400 text-sm md:text-base">
            Clarify what protects your energy and what you need to thrive. Everything stays encrypted only on this device — never sent to any server.
          </p>
        </header>

        {message && (
          <div className="mb-6 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-center">
            {message}
          </div>
        )}

        {/* Boundaries */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">Personal Boundaries</h2>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <select
              value={newBoundary.category}
              onChange={(e) => setNewBoundary({ ...newBoundary, category: e.target.value })}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            >
              {BOUNDARY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              value={newBoundary.description}
              onChange={(e) => setNewBoundary({ ...newBoundary, description: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && addBoundary()}
              placeholder="Describe a boundary that supports you..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            />
            <button
              type="button"
              onClick={addBoundary}
              disabled={saving || !newBoundary.description.trim()}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 rounded-lg text-sm"
            >
              Add
            </button>
          </div>

          {data.boundaries.length === 0 ? (
            <p className="text-gray-500 text-sm">No boundaries recorded yet. Add one when it feels right.</p>
          ) : (
            <div className="space-y-3">
              {data.boundaries.map((b) => (
                <div key={b.id} className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex justify-between items-start gap-3">
                  <div>
                    <p className="text-xs text-ryvynn-cyan mb-1">{b.category} · {b.date}</p>
                    <p className="text-sm">{b.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBoundary(b.id)}
                    className="text-xs text-gray-500 hover:text-red-400 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Needs */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">Current Needs</h2>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <select
              value={newNeed.category}
              onChange={(e) => setNewNeed({ ...newNeed, category: e.target.value })}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            >
              {NEED_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={newNeed.status}
              onChange={(e) => setNewNeed({ ...newNeed, status: e.target.value as Need['status'] })}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            >
              <option value="">Status</option>
              <option value="met">Met</option>
              <option value="partial">Partial</option>
              <option value="unmet">Unmet</option>
            </select>
            <input
              type="text"
              value={newNeed.description}
              onChange={(e) => setNewNeed({ ...newNeed, description: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && addNeed()}
              placeholder="What do you need right now?"
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            />
            <button
              type="button"
              onClick={addNeed}
              disabled={saving || !newNeed.description.trim()}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 rounded-lg text-sm"
            >
              Add
            </button>
          </div>

          {data.needs.length === 0 ? (
            <p className="text-gray-500 text-sm">No needs recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.needs.map((n) => (
                <div key={n.id} className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex justify-between items-start gap-3">
                  <div>
                    <p className="text-xs text-ryvynn-purple mb-1">
                      {n.category}
                      {n.status && ` · ${n.status}`}
                    </p>
                    <p className="text-sm">{n.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNeed(n.id)}
                    className="text-xs text-gray-500 hover:text-red-400 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reflections */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Reflections</h2>
          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newReflection}
              onChange={(e) => setNewReflection(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addReflection()}
              placeholder="A short note on honoring boundaries or needs..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            />
            <button
              type="button"
              onClick={addReflection}
              disabled={saving || !newReflection.trim()}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 rounded-lg text-sm"
            >
              Add
            </button>
          </div>

          {data.reflections.length === 0 ? (
            <p className="text-gray-500 text-sm">No reflections yet.</p>
          ) : (
            <div className="space-y-3">
              {data.reflections.map((r) => (
                <div key={r.id} className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">{r.date}</p>
                  <p className="text-sm">{r.note}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
