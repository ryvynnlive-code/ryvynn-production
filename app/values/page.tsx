'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const VALUES_KEY = 'nxx-private-values-encrypted';

interface Reflection {
  id: string;
  date: string;
  note: string;
}

interface ValuesData {
  selectedValues: string[];
  customValue: string;
  purposeStatement: string;
  whyItMatters: string;
  reflections: Reflection[];
}

const COMMON_VALUES = [
  'Compassion',
  'Courage',
  'Honesty',
  'Growth',
  'Connection',
  'Freedom',
  'Purpose',
  'Resilience',
  'Kindness',
  'Authenticity',
  'Gratitude',
  'Peace',
  'Strength',
  'Hope',
  'Integrity',
  'Creativity',
  'Service',
  'Balance',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Values & Purpose vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateValuesPurposePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<ValuesData>({
    selectedValues: [],
    customValue: '',
    purposeStatement: '',
    whyItMatters: '',
    reflections: [],
  });
  const [newReflection, setNewReflection] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    try {
      const encrypted = localStorage.getItem(VALUES_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your values.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as ValuesData;
      setData({
        selectedValues: Array.isArray(parsed.selectedValues) ? parsed.selectedValues : [],
        customValue: '',
        purposeStatement: parsed.purposeStatement || '',
        whyItMatters: parsed.whyItMatters || '',
        reflections: Array.isArray(parsed.reflections)
          ? parsed.reflections.sort((a, b) => b.date.localeCompare(a.date))
          : [],
      });
    } catch (err) {
      console.error('Failed to load values', err);
      setMessage('Unable to decrypt existing data. You may start fresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const saveData = async (updated: ValuesData) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return;
    }
    setSaving(true);
    try {
      const toSave = { ...updated, customValue: '' }; // don't persist temp custom input
      const encrypted = await encrypt(JSON.stringify(toSave), passphrase);
      localStorage.setItem(VALUES_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleValue = (val: string) => {
    setData((prev) => {
      const exists = prev.selectedValues.includes(val);
      const selectedValues = exists
        ? prev.selectedValues.filter((v) => v !== val)
        : [...prev.selectedValues, val];
      return { ...prev, selectedValues };
    });
  };

  const addCustomValue = () => {
    const trimmed = data.customValue.trim();
    if (!trimmed || data.selectedValues.includes(trimmed)) return;
    setData((prev) => ({
      ...prev,
      selectedValues: [...prev.selectedValues, trimmed],
      customValue: '',
    }));
  };

  const addReflection = async () => {
    if (!newReflection.trim()) return;
    const reflection: Reflection = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      note: newReflection.trim(),
    };
    const updated = {
      ...data,
      reflections: [reflection, ...data.reflections],
    };
    await saveData(updated);
    setNewReflection('');
  };

  const handleSaveCore = async () => {
    await saveData(data);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold">Values & Purpose</h1>
          <div className="w-16" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 text-sm mb-8 mt-4">
          Clarify what matters most. Everything stays encrypted only on this device — never sent to any server.
        </p>

        {message && (
          <div className="mb-6 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-center">
            {message}
          </div>
        )}

        {/* Core Values */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Core Values</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {COMMON_VALUES.map((val) => {
              const selected = data.selectedValues.includes(val);
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => toggleValue(val)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selected
                      ? 'bg-ryvynn-purple/20 border-ryvynn-purple text-white'
                      : 'bg-gray-900 border-gray-700 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={data.customValue}
              onChange={(e) => setData({ ...data, customValue: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && addCustomValue()}
              placeholder="Add a custom value..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            />
            <button
              type="button"
              onClick={addCustomValue}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm"
            >
              Add
            </button>
          </div>
          {data.selectedValues.length > 0 && (
            <p className="text-xs text-gray-500 mt-3">
              Selected: {data.selectedValues.join(', ')}
            </p>
          )}
        </section>

        {/* Purpose */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3">Personal Purpose</h2>
          <textarea
            value={data.purposeStatement}
            onChange={(e) => setData({ ...data, purposeStatement: e.target.value })}
            placeholder="What gives your life direction or meaning right now? (optional)"
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-ryvynn-cyan resize-y"
          />
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3">Why It Matters</h2>
          <textarea
            value={data.whyItMatters}
            onChange={(e) => setData({ ...data, whyItMatters: e.target.value })}
            placeholder="How do these values and purpose support you through difficult moments?"
            rows={3}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-ryvynn-cyan resize-y"
          />
          <button
            type="button"
            onClick={handleSaveCore}
            disabled={saving}
            className="mt-4 px-6 py-2.5 bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 rounded-lg font-medium text-sm"
          >
            {saving ? 'Saving...' : 'Save Values & Purpose'}
          </button>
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
              placeholder="A short reflection or reminder..."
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
            <p className="text-gray-500 text-sm">No reflections yet. Add one when it feels right.</p>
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
