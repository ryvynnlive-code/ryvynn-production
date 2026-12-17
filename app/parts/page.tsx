'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const PARTS_KEY = 'nxx-private-parts-encrypted';

interface PartsEntry {
  id: string;
  date: string;
  partNameOrRole: string;
  partType: string;
  ageOrOrigin: string;
  messageFromPart: string;
  whatItNeeds: string;
  bodyLocationOrSensation: string;
  intensity: string;
  compassionateResponse: string;
  howItServes: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Parts Work vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivatePartsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<PartsEntry[]>([]);
  const [form, setForm] = useState({
    partNameOrRole: '',
    partType: '',
    ageOrOrigin: '',
    messageFromPart: '',
    whatItNeeds: '',
    bodyLocationOrSensation: '',
    intensity: '',
    compassionateResponse: '',
    howItServes: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(PARTS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        setMessage('Unable to decrypt existing entries. Passphrase may have changed.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: PartsEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const ciphertext = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(PARTS_KEY, ciphertext);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.partNameOrRole.trim()) {
      setMessage('Part name or role is required.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: PartsEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      ...form,
    };
    const updated = [entry, ...entries].slice(0, 200);
    await saveEntries(updated);
    setForm({
      partNameOrRole: '',
      partType: '',
      ageOrOrigin: '',
      messageFromPart: '',
      whatItNeeds: '',
      bodyLocationOrSensation: '',
      intensity: '',
      compassionateResponse: '',
      howItServes: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setMessage('Entry deleted.');
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Parts Work & Inner Family</h1>
          <p className="text-gray-400 mt-1 text-sm">
            Explore protective and vulnerable parts with compassion. All data is encrypted and stays only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Part name or role *</label>
            <input
              type="text"
              value={form.partNameOrRole}
              onChange={(e) => setForm({ ...form, partNameOrRole: e.target.value })}
              placeholder="e.g., The Protector, Inner Child, The Critic"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Part type</label>
              <input
                type="text"
                value={form.partType}
                onChange={(e) => setForm({ ...form, partType: e.target.value })}
                placeholder="Protective, Vulnerable, Exile, Manager, Firefighter"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Age or origin</label>
              <input
                type="text"
                value={form.ageOrOrigin}
                onChange={(e) => setForm({ ...form, ageOrOrigin: e.target.value })}
                placeholder="e.g., 7 years old, from childhood, recent"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Message from the part</label>
            <textarea
              value={form.messageFromPart}
              onChange={(e) => setForm({ ...form, messageFromPart: e.target.value })}
              placeholder="What is this part saying or trying to communicate?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What it needs</label>
            <textarea
              value={form.whatItNeeds}
              onChange={(e) => setForm({ ...form, whatItNeeds: e.target.value })}
              placeholder="Safety, acknowledgment, rest, protection, love, etc."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body location or sensation</label>
              <input
                type="text"
                value={form.bodyLocationOrSensation}
                onChange={(e) => setForm({ ...form, bodyLocationOrSensation: e.target.value })}
                placeholder="Chest tightness, belly, throat, etc."
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1-10)</label>
              <input
                type="text"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                placeholder="1-10"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate response from Self</label>
            <textarea
              value={form.compassionateResponse}
              onChange={(e) => setForm({ ...form, compassionateResponse: e.target.value })}
              placeholder="What would your calm, curious Self say to this part?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How this part has served or protected</label>
            <textarea
              value={form.howItServes}
              onChange={(e) => setForm({ ...form, howItServes: e.target.value })}
              placeholder="What has this part been trying to do for you?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What did you notice? Any shifts in relationship to this part?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        {message && (
          <p className="text-center text-sm text-green-400 mb-6">{message}</p>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your parts explorations stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-gray-400">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.partNameOrRole && <p><strong className="text-gray-300">Part:</strong> {entry.partNameOrRole}</p>}
                {entry.partType && <p><strong className="text-gray-300">Type:</strong> {entry.partType}</p>}
                {entry.ageOrOrigin && <p><strong className="text-gray-300">Origin:</strong> {entry.ageOrOrigin}</p>}
                {entry.messageFromPart && <p className="mt-1"><strong className="text-gray-300">Message:</strong> {entry.messageFromPart}</p>}
                {entry.whatItNeeds && <p className="mt-1"><strong className="text-gray-300">Needs:</strong> {entry.whatItNeeds}</p>}
                {entry.bodyLocationOrSensation && <p className="mt-1"><strong className="text-gray-300">Body:</strong> {entry.bodyLocationOrSensation}</p>}
                {entry.intensity && <p><strong className="text-gray-300">Intensity:</strong> {entry.intensity}</p>}
                {entry.compassionateResponse && <p className="mt-1"><strong className="text-gray-300">Response:</strong> {entry.compassionateResponse}</p>}
                {entry.howItServes && <p className="mt-1"><strong className="text-gray-300">Serves:</strong> {entry.howItServes}</p>}
                {entry.reflection && <p className="mt-1"><strong className="text-gray-300">Reflection:</strong> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1 text-gray-400">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
