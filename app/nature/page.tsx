'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const NATURE_KEY = 'nxx-private-nature-encrypted';

interface NatureEntry {
  id: string;
  date: string;
  title: string;
  locationOrSetting: string;
  duration: string;
  weatherOrConditions: string;
  sensoryExperiences: string;
  bodySensationsBeforeAfter: string;
  emotionsBeforeAfter: string;
  nervousSystemShift: string;
  insightsOrClarity: string;
  howItSupportedMe: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Nature Connection vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateNaturePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<NatureEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    locationOrSetting: '',
    duration: '',
    weatherOrConditions: '',
    sensoryExperiences: '',
    bodySensationsBeforeAfter: '',
    emotionsBeforeAfter: '',
    nervousSystemShift: '',
    insightsOrClarity: '',
    howItSupportedMe: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const encrypted = localStorage.getItem(NATURE_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load nature entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: NatureEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(NATURE_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.locationOrSetting.trim()) {
      setMessage('Please add at least a title or the location/setting.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: NatureEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      locationOrSetting: '',
      duration: '',
      weatherOrConditions: '',
      sensoryExperiences: '',
      bodySensationsBeforeAfter: '',
      emotionsBeforeAfter: '',
      nervousSystemShift: '',
      insightsOrClarity: '',
      howItSupportedMe: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Nature connection entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this nature entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Nature Connection vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
              ← Dashboard
            </Link>
            <h1 className="text-3xl font-light mt-2">Nature Connection Vault</h1>
            <p className="text-gray-400 text-sm mt-1">
              Private device-only space to notice, savor, and deepen connection with the natural world.
            </p>
          </div>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-medium mb-4">New Nature Connection Entry</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., Morning walk in the park, sitting by the river..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Location or setting</label>
            <textarea
              value={form.locationOrSetting}
              onChange={(e) => setForm({ ...form, locationOrSetting: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where were you? Park, forest, backyard, near water..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Duration (approx.)</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., 20 minutes, an hour"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Weather or conditions</label>
            <input
              type="text"
              value={form.weatherOrConditions}
              onChange={(e) => setForm({ ...form, weatherOrConditions: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Sunny, overcast, gentle breeze, after rain..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Sensory experiences</label>
            <textarea
              value={form.sensoryExperiences}
              onChange={(e) => setForm({ ...form, sensoryExperiences: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you see, hear, smell, touch, or feel?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations before / after</label>
            <textarea
              value={form.bodySensationsBeforeAfter}
              onChange={(e) => setForm({ ...form, bodySensationsBeforeAfter: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tension easing, more grounded, expansive, alive..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions before / after</label>
            <textarea
              value={form.emotionsBeforeAfter}
              onChange={(e) => setForm({ ...form, emotionsBeforeAfter: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="From restless to calm, more present, grateful..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Nervous system shift</label>
            <textarea
              value={form.nervousSystemShift}
              onChange={(e) => setForm({ ...form, nervousSystemShift: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="More regulated, settled, activated in a healthy way..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Insights or clarity</label>
            <textarea
              value={form.insightsOrClarity}
              onChange={(e) => setForm({ ...form, insightsOrClarity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shifted in how you see things?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">How this supported me</label>
            <textarea
              value={form.howItSupportedMe}
              onChange={(e) => setForm({ ...form, howItSupportedMe: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Restoration, perspective, belonging, regulation..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind word to yourself about this experience..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to remember..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Additional notes (optional)"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately on this device'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Nature Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first nature connection is waiting.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.locationOrSetting && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Setting:</span> {entry.locationOrSetting}</p>
                  )}
                  {entry.weatherOrConditions && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Conditions:</span> {entry.weatherOrConditions}</p>
                  )}
                  {entry.sensoryExperiences && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Senses:</span> {entry.sensoryExperiences}</p>
                  )}
                  {entry.emotionsBeforeAfter && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsBeforeAfter}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-400 mt-2 italic">{entry.reflection}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
