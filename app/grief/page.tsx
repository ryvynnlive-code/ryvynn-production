'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const GRIEF_KEY = 'nxx-private-grief-encrypted';

interface GriefEntry {
  id: string;
  date: string;
  lossOrRelationship: string;
  typeOfLoss: string;
  intensity: number;
  emotions: string;
  memoriesOrMeaning: string;
  whatINeedNow: string;
  supportOrRitual: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Grief & Loss vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateGriefPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<GriefEntry[]>([]);
  const [form, setForm] = useState({
    lossOrRelationship: '',
    typeOfLoss: 'other',
    intensity: 5,
    emotions: '',
    memoriesOrMeaning: '',
    whatINeedNow: '',
    supportOrRitual: '',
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
        const stored = localStorage.getItem(GRIEF_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load grief entries', e);
        setMessage('Could not decrypt existing entries. Passphrase may be incorrect.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: GriefEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(GRIEF_KEY, encrypted);
    setEntries(updated);
  }

  async function addEntry() {
    if (!form.lossOrRelationship.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: GriefEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      lossOrRelationship: form.lossOrRelationship.trim(),
      typeOfLoss: form.typeOfLoss,
      intensity: form.intensity,
      emotions: form.emotions.trim(),
      memoriesOrMeaning: form.memoriesOrMeaning.trim(),
      whatINeedNow: form.whatINeedNow.trim(),
      supportOrRitual: form.supportOrRitual.trim(),
      reflection: form.reflection.trim(),
      notes: form.notes.trim(),
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      lossOrRelationship: '',
      typeOfLoss: 'other',
      intensity: 5,
      emotions: '',
      memoriesOrMeaning: '',
      whatINeedNow: '',
      supportOrRitual: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Grief & loss entry saved privately on this device.');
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
          <div className="text-4xl mb-4">🕯️</div>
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
            Grief & Loss
          </h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 text-sm mb-8 text-center">
          Private device-only space for losses, emotions, and meaning. Nothing leaves this device.
        </p>

        {message && (
          <div className="bg-green-900/30 border border-green-700 text-green-200 px-4 py-3 rounded-lg mb-6 text-sm">
            {message}
          </div>
        )}

        {/* Add Entry Form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Log a Loss or Grief Moment</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Loss or Relationship</label>
              <input
                value={form.lossOrRelationship}
                onChange={(e) => setForm({ ...form, lossOrRelationship: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                placeholder="Who or what (optional name or description)"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Type of Loss</label>
              <select
                value={form.typeOfLoss}
                onChange={(e) => setForm({ ...form, typeOfLoss: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
              >
                <option value="death">Death</option>
                <option value="relationship">Relationship / Connection</option>
                <option value="identity">Identity / Role</option>
                <option value="health">Health / Ability</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
              <input
                type="range"
                min={1}
                max={10}
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: Number(e.target.value) })}
                className="w-full"
              />
              <div className="text-center text-sm text-gray-400 mt-1">{form.intensity}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions</label>
              <textarea
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What you are feeling right now"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Memories or Meaning</label>
              <textarea
                value={form.memoriesOrMeaning}
                onChange={(e) => setForm({ ...form, memoriesOrMeaning: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What this meant or still means"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What I Need Now</label>
              <input
                value={form.whatINeedNow}
                onChange={(e) => setForm({ ...form, whatINeedNow: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                placeholder="Rest, presence, ritual, support..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Support or Ritual</label>
              <textarea
                value={form.supportOrRitual}
                onChange={(e) => setForm({ ...form, supportOrRitual: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="What has helped or you plan to do"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Reflection</label>
              <textarea
                value={form.reflection}
                onChange={(e) => setForm({ ...form, reflection: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Anything you want to remember about this moment"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Optional additional notes"
              />
            </div>
            <button
              onClick={addEntry}
              disabled={saving || !form.lossOrRelationship.trim()}
              className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/80 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Privately'}
            </button>
          </div>
        </div>

        {/* Entries List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No entries yet. This space is yours alone.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <span className="ml-3 text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                        {entry.typeOfLoss}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <h3 className="font-medium text-white mb-2">{entry.lossOrRelationship}</h3>
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensity}/10</p>
                  {entry.emotions && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotions}</p>}
                  {entry.memoriesOrMeaning && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Meaning:</span> {entry.memoriesOrMeaning}</p>}
                  {entry.whatINeedNow && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Need now:</span> {entry.whatINeedNow}</p>}
                  {entry.supportOrRitual && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Support/Ritual:</span> {entry.supportOrRitual}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-sm text-gray-400 mt-2 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
