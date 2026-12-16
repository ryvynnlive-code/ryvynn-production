'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ANGER_KEY = 'nxx-private-anger-encrypted';

interface AngerEntry {
  id: string;
  date: string;
  triggerOrSituation: string;
  intensity: number;
  bodySensations: string;
  thoughts: string;
  impulseOrUrge: string;
  responseTaken: string;
  whatHelped: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Anger & Impulse Control vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAngerPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AngerEntry[]>([]);
  const [form, setForm] = useState({
    triggerOrSituation: '',
    intensity: 5,
    bodySensations: '',
    thoughts: '',
    impulseOrUrge: '',
    responseTaken: '',
    whatHelped: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(ANGER_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load anger entries', e);
        setMessage('Could not decrypt existing entries. Passphrase may be incorrect.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: AngerEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(ANGER_KEY, encrypted);
    setEntries(updated);
  }

  async function addEntry() {
    if (!form.triggerOrSituation.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: AngerEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      triggerOrSituation: form.triggerOrSituation.trim(),
      intensity: form.intensity,
      bodySensations: form.bodySensations.trim(),
      thoughts: form.thoughts.trim(),
      impulseOrUrge: form.impulseOrUrge.trim(),
      responseTaken: form.responseTaken.trim(),
      whatHelped: form.whatHelped.trim(),
      reflection: form.reflection.trim(),
      notes: form.notes.trim(),
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      triggerOrSituation: '',
      intensity: 5,
      bodySensations: '',
      thoughts: '',
      impulseOrUrge: '',
      responseTaken: '',
      whatHelped: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Anger & impulse entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setMessage('Entry permanently deleted from this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔥</div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-center flex-1">
            Anger & Impulse Control
          </h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 text-sm mb-8 text-center">
          Private device-only log for anger triggers, impulses, and what helped. Nothing leaves this device.
        </p>

        {message && (
          <div className="bg-green-900/30 border border-green-700 text-green-200 px-4 py-3 rounded-lg mb-6 text-sm">
            {message}
          </div>
        )}

        {/* Add Entry Form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Log an Anger or Impulse Moment</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Trigger or Situation</label>
              <textarea
                value={form.triggerOrSituation}
                onChange={(e) => setForm({ ...form, triggerOrSituation: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What happened?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
              <input
                type="range"
                min={1}
                max={10}
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-center text-sm text-gray-300">{form.intensity}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
              <input
                value={form.bodySensations}
                onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                placeholder="Heat, tension, racing heart..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Thoughts</label>
              <textarea
                value={form.thoughts}
                onChange={(e) => setForm({ ...form, thoughts: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What was going through your mind?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Impulse or Urge</label>
              <input
                value={form.impulseOrUrge}
                onChange={(e) => setForm({ ...form, impulseOrUrge: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                placeholder="What did you want to do?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Response Taken</label>
              <input
                value={form.responseTaken}
                onChange={(e) => setForm({ ...form, responseTaken: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                placeholder="What did you actually do?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What Helped</label>
              <textarea
                value={form.whatHelped}
                onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Breathing, walk, pause, support..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Reflection</label>
              <textarea
                value={form.reflection}
                onChange={(e) => setForm({ ...form, reflection: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What would you do differently next time?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
              />
            </div>
            <button
              onClick={addEntry}
              disabled={saving || !form.triggerOrSituation.trim()}
              className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/80 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Entry Privately'}
            </button>
          </div>
        </div>

        {/* Entries List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No entries yet. Your logs stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="text-sm space-y-1">
                    <p><span className="text-gray-400">Trigger:</span> {entry.triggerOrSituation}</p>
                    <p><span className="text-gray-400">Intensity:</span> {entry.intensity}/10</p>
                    {entry.bodySensations && <p><span className="text-gray-400">Body:</span> {entry.bodySensations}</p>}
                    {entry.thoughts && <p><span className="text-gray-400">Thoughts:</span> {entry.thoughts}</p>}
                    {entry.impulseOrUrge && <p><span className="text-gray-400">Impulse:</span> {entry.impulseOrUrge}</p>}
                    {entry.responseTaken && <p><span className="text-gray-400">Response:</span> {entry.responseTaken}</p>}
                    {entry.whatHelped && <p><span className="text-gray-400">Helped:</span> {entry.whatHelped}</p>}
                    {entry.reflection && <p><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                    {entry.notes && <p><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
