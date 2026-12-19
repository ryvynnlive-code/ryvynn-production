'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RAIN_KEY = 'nxx-private-rain-encrypted';

interface RainEntry {
  id: string;
  date: string;
  title: string;
  situationOrEmotion: string;
  recognize: string;
  allow: string;
  investigate: string;
  nurture: string;
  intensityBefore: string;
  intensityAfter: string;
  insights: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted RAIN Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateRainPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<RainEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrEmotion: '',
    recognize: '',
    allow: '',
    investigate: '',
    nurture: '',
    intensityBefore: '',
    intensityAfter: '',
    insights: '',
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
        const encrypted = localStorage.getItem(RAIN_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load RAIN entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: RainEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(RAIN_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.recognize.trim() && !form.situationOrEmotion.trim()) {
      setMessage('Please describe the situation/emotion or what you recognized.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: RainEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      situationOrEmotion: '',
      recognize: '',
      allow: '',
      investigate: '',
      nurture: '',
      intensityBefore: '',
      intensityAfter: '',
      insights: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Practice logged privately on this device.');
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
        <p>Loading your private vault...</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">RAIN Practice</h1>
          <p className="text-gray-400 text-sm">
            Private device-only log for RAIN (Recognize, Allow, Investigate, Nurture) mindfulness practice. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Anxiety before meeting"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Situation or emotion</label>
              <input
                type="text"
                value={form.situationOrEmotion}
                onChange={(e) => setForm({ ...form, situationOrEmotion: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Tightness and worry"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Recognize — What did you notice?</label>
            <textarea
              value={form.recognize}
              onChange={(e) => setForm({ ...form, recognize: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Named the emotion, body sensation, thought..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Allow — How did you allow it to be here?</label>
            <textarea
              value={form.allow}
              onChange={(e) => setForm({ ...form, allow: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Paused, softened resistance, said yes to the feeling..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Investigate — What did you explore with kindness?</label>
            <textarea
              value={form.investigate}
              onChange={(e) => setForm({ ...form, investigate: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Where in the body? What story? What does it need?..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Nurture — How did you offer care?</label>
            <textarea
              value={form.nurture}
              onChange={(e) => setForm({ ...form, nurture: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Hand on heart, kind phrase, breath, self-compassion..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., 4"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Insights from the practice</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="What you learned about the emotion or yourself..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="How it felt overall, what you will carry forward..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Optional additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan text-black font-medium py-2.5 rounded-lg hover:bg-cyan-300 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Log Practice'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Practices</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Your entries stay encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-ryvynn-cyan font-medium">{entry.title || 'RAIN Practice'}</span>
                      <span className="text-gray-500 ml-2">{entry.date}</span>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.situationOrEmotion && <p className="text-gray-300"><strong>Situation:</strong> {entry.situationOrEmotion}</p>}
                  {entry.recognize && <p className="text-gray-300 mt-1"><strong>Recognize:</strong> {entry.recognize}</p>}
                  {entry.allow && <p className="text-gray-300 mt-1"><strong>Allow:</strong> {entry.allow}</p>}
                  {entry.investigate && <p className="text-gray-300 mt-1"><strong>Investigate:</strong> {entry.investigate}</p>}
                  {entry.nurture && <p className="text-gray-300 mt-1"><strong>Nurture:</strong> {entry.nurture}</p>}
                  {(entry.intensityBefore || entry.intensityAfter) && (
                    <p className="text-gray-400 mt-1">Intensity: {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                  )}
                  {entry.insights && <p className="text-gray-300 mt-1"><strong>Insights:</strong> {entry.insights}</p>}
                  {entry.reflection && <p className="text-gray-400 mt-1 italic">{entry.reflection}</p>}
                  {entry.notes && <p className="text-gray-500 mt-1">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
