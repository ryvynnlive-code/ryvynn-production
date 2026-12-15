'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const THOUGHTS_KEY = 'nxx-private-thought-records-encrypted';

interface ThoughtRecord {
  id: string;
  date: string;
  situation: string;
  automaticThought: string;
  emotions: string;
  intensity: number;
  evidenceFor: string;
  evidenceAgainst: string;
  balancedThought: string;
  outcome: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Thought Records vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateThoughtRecordsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [records, setRecords] = useState<ThoughtRecord[]>([]);
  const [form, setForm] = useState({
    situation: '',
    automaticThought: '',
    emotions: '',
    intensity: 5,
    evidenceFor: '',
    evidenceAgainst: '',
    balancedThought: '',
    outcome: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(THOUGHTS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setRecords(parsed);
          }
        }
      } catch (e) {
        setMessage('Could not decrypt existing data. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveRecords(updated: ThoughtRecord[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(THOUGHTS_KEY, encrypted);
      setRecords(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addRecord() {
    if (!form.situation.trim() || !form.automaticThought.trim()) return;
    const record: ThoughtRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      situation: form.situation.trim(),
      automaticThought: form.automaticThought.trim(),
      emotions: form.emotions.trim(),
      intensity: form.intensity,
      evidenceFor: form.evidenceFor.trim(),
      evidenceAgainst: form.evidenceAgainst.trim(),
      balancedThought: form.balancedThought.trim(),
      outcome: form.outcome.trim(),
    };
    const updated = [record, ...records].slice(0, 100);
    await saveRecords(updated);
    setForm({
      situation: '',
      automaticThought: '',
      emotions: '',
      intensity: 5,
      evidenceFor: '',
      evidenceAgainst: '',
      balancedThought: '',
      outcome: '',
    });
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault…</p>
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
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Thought Records Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private CBT-inspired space to examine automatic thoughts. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* New record form */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold">New Thought Record</h2>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Situation / Context</label>
            <textarea
              value={form.situation}
              onChange={e => setForm({ ...form, situation: e.target.value })}
              placeholder="What was happening?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Automatic Thought</label>
            <textarea
              value={form.automaticThought}
              onChange={e => setForm({ ...form, automaticThought: e.target.value })}
              placeholder="What went through your mind?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Emotion(s)</label>
              <input
                type="text"
                value={form.emotions}
                onChange={e => setForm({ ...form, emotions: e.target.value })}
                placeholder="e.g. anxious, sad, angry"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Intensity (1-10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.intensity}
                onChange={e => setForm({ ...form, intensity: parseInt(e.target.value) || 5 })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Evidence Supporting the Thought</label>
            <textarea
              value={form.evidenceFor}
              onChange={e => setForm({ ...form, evidenceFor: e.target.value })}
              placeholder="Facts that support it…"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Evidence Against the Thought</label>
            <textarea
              value={form.evidenceAgainst}
              onChange={e => setForm({ ...form, evidenceAgainst: e.target.value })}
              placeholder="Facts that challenge it…"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Balanced / Alternative Thought</label>
            <textarea
              value={form.balancedThought}
              onChange={e => setForm({ ...form, balancedThought: e.target.value })}
              placeholder="A more balanced way to see this…"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Outcome / How it feels now (optional)</label>
            <textarea
              value={form.outcome}
              onChange={e => setForm({ ...form, outcome: e.target.value })}
              placeholder="Any shift in feeling or perspective?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <button
            onClick={addRecord}
            disabled={saving || !form.situation.trim() || !form.automaticThought.trim()}
            className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Thought Record'}
          </button>
        </div>

        {/* Records list */}
        {records.length > 0 && (
          <div className="mt-10">
            <h2 className="font-semibold mb-4">Your Records ({records.length})</h2>
            <div className="space-y-4">
              {records.map(r => (
                <div key={r.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{r.date}</span>
                    <span>Intensity: {r.intensity}/10</span>
                  </div>
                  <p><span className="text-gray-400">Situation:</span> {r.situation}</p>
                  <p className="mt-1"><span className="text-gray-400">Thought:</span> {r.automaticThought}</p>
                  {r.emotions && <p className="mt-1"><span className="text-gray-400">Emotions:</span> {r.emotions}</p>}
                  {r.evidenceFor && <p className="mt-1 text-xs"><span className="text-gray-500">For:</span> {r.evidenceFor}</p>}
                  {r.evidenceAgainst && <p className="mt-1 text-xs"><span className="text-gray-500">Against:</span> {r.evidenceAgainst}</p>}
                  {r.balancedThought && <p className="mt-2 text-ryvynn-cyan/90">Balanced: {r.balancedThought}</p>}
                  {r.outcome && <p className="mt-1 text-xs text-gray-400">Outcome: {r.outcome}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {records.length === 0 && !loading && (
          <p className="mt-10 text-center text-gray-500 text-sm">No thought records yet. Your entries stay encrypted on this device only.</p>
        )}
      </div>
    </div>
  );
}
