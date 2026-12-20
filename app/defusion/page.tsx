'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const DEFUSION_KEY = 'nxx-private-defusion-encrypted';

interface DefusionEntry {
  id: string;
  date: string;
  title: string;
  thoughtOrFusion: string;
  contextOrTrigger: string;
  intensityOfFusion: string;
  defusionTechniqueUsed: string;
  practiceDescription: string;
  intensityAfter: string;
  whatShiftedOrNoticed: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Cognitive Defusion vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateDefusionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<DefusionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    thoughtOrFusion: '',
    contextOrTrigger: '',
    intensityOfFusion: '',
    defusionTechniqueUsed: '',
    practiceDescription: '',
    intensityAfter: '',
    whatShiftedOrNoticed: '',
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
        const encrypted = localStorage.getItem(DEFUSION_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load defusion entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: DefusionEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(DEFUSION_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.thoughtOrFusion.trim() && !form.title.trim()) {
      setMessage('Please describe the thought or give the entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: DefusionEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      thoughtOrFusion: '',
      contextOrTrigger: '',
      intensityOfFusion: '',
      defusionTechniqueUsed: '',
      practiceDescription: '',
      intensityAfter: '',
      whatShiftedOrNoticed: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Defusion practice saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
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
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Cognitive Defusion</h1>
          <p className="text-gray-400 mt-1">
            Private device-only practice log for unhooking from sticky thoughts. All data stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/40 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <h2 className="text-lg font-semibold">New Defusion Practice</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. Morning self-criticism loop"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Sticky Thought or Fusion *</label>
            <textarea
              value={form.thoughtOrFusion}
              onChange={(e) => setForm({ ...form, thoughtOrFusion: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="The thought that felt true or hooked me…"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or Trigger</label>
            <textarea
              value={form.contextOrTrigger}
              onChange={(e) => setForm({ ...form, contextOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening when the thought showed up?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of Fusion (1-10)</label>
              <input
                type="text"
                value={form.intensityOfFusion}
                onChange={(e) => setForm({ ...form, intensityOfFusion: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="How believable or sticky? e.g. 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Defusion Technique Used</label>
              <input
                type="text"
                value={form.defusionTechniqueUsed}
                onChange={(e) => setForm({ ...form, defusionTechniqueUsed: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="Thanking mind, leaves on stream, silly voice, naming…"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Practice Description</label>
            <textarea
              value={form.practiceDescription}
              onChange={(e) => setForm({ ...form, practiceDescription: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How did you practice unhooking from the thought?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity After (optional)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 4"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Shifted or Noticed</label>
            <textarea
              value={form.whatShiftedOrNoticed}
              onChange={(e) => setForm({ ...form, whatShiftedOrNoticed: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Did the thought feel less sticky? Any space opened?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind message to yourself about this practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any insight about how your mind works or what helps?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save Defusion Practice'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recent Practices ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices saved yet. Your first entry will appear here, encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || entry.thoughtOrFusion || 'Defusion Practice'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.thoughtOrFusion && <p className="text-sm text-gray-300"><span className="text-gray-500">Thought:</span> {entry.thoughtOrFusion} {entry.intensityOfFusion && `(fusion ${entry.intensityOfFusion}/10)`}</p>}
                {entry.contextOrTrigger && <p className="text-sm text-gray-300"><span className="text-gray-500">Context:</span> {entry.contextOrTrigger}</p>}
                {entry.defusionTechniqueUsed && <p className="text-sm text-gray-300"><span className="text-gray-500">Technique:</span> {entry.defusionTechniqueUsed}</p>}
                {entry.practiceDescription && <p className="text-sm text-gray-300"><span className="text-gray-500">Practice:</span> {entry.practiceDescription}</p>}
                {entry.whatShiftedOrNoticed && <p className="text-sm text-gray-300"><span className="text-gray-500">Shifted:</span> {entry.whatShiftedOrNoticed}</p>}
                {entry.intensityAfter && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity after:</span> {entry.intensityAfter}</p>}
                {entry.selfCompassionNote && <p className="text-sm text-gray-300"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm text-gray-400 italic">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
