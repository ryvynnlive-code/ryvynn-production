'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELFCARE_KEY = 'nxx-private-selfcare-encrypted';

interface SelfCareActivity {
  id: string;
  name: string;
  category: string;
  description: string;
  whenItHelps: string;
  notes: string;
  dateAdded: string;
}

interface PracticeEntry {
  id: string;
  activityName: string;
  date: string;
  note: string;
}

interface SelfCareData {
  activities: SelfCareActivity[];
  practices: PracticeEntry[];
}

const CATEGORIES = [
  'Physical',
  'Emotional',
  'Mental',
  'Social',
  'Creative',
  'Spiritual',
  'Rest & Sleep',
  'Sensory',
];

const SUGGESTED_ACTIVITIES = [
  'Short walk outside',
  'Warm shower or bath',
  'Listen to music',
  'Journal for 5 minutes',
  'Call or text a safe person',
  'Gentle stretching',
  'Drink water or tea mindfully',
  'Sit in sunlight',
  'Listen to a guided meditation',
  'Draw or color',
  'Name five things you can see',
  'Rest with no agenda',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Care vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfCarePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<SelfCareData>({ activities: [], practices: [] });
  const [newActivity, setNewActivity] = useState({
    name: '',
    category: 'Emotional',
    description: '',
    whenItHelps: '',
    notes: '',
  });
  const [practiceNote, setPracticeNote] = useState('');
  const [selectedActivity, setSelectedActivity] = useState('');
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
      if (typeof window === 'undefined') return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      const stored = localStorage.getItem(SELFCARE_KEY);
      if (stored) {
        try {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          setData({
            activities: Array.isArray(parsed.activities) ? parsed.activities : [],
            practices: Array.isArray(parsed.practices) ? parsed.practices.slice(0, 50) : [],
          });
        } catch {
          setMessage('Could not decrypt existing data. Check your passphrase.');
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  async function saveData(updated: SelfCareData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELFCARE_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function addActivity() {
    if (!newActivity.name.trim()) return;
    const activity: SelfCareActivity = {
      id: crypto.randomUUID(),
      name: newActivity.name.trim(),
      category: newActivity.category,
      description: newActivity.description.trim(),
      whenItHelps: newActivity.whenItHelps.trim(),
      notes: newActivity.notes.trim(),
      dateAdded: new Date().toISOString(),
    };
    const updated = {
      ...data,
      activities: [activity, ...data.activities],
    };
    await saveData(updated);
    setNewActivity({ name: '', category: 'Emotional', description: '', whenItHelps: '', notes: '' });
  }

  async function removeActivity(id: string) {
    if (!confirm('Remove this activity from your vault?')) return;
    const updated = {
      ...data,
      activities: data.activities.filter(a => a.id !== id),
    };
    await saveData(updated);
  }

  async function logPractice() {
    if (!selectedActivity && !practiceNote.trim()) return;
    const activityName = selectedActivity || 'General self-care';
    const entry: PracticeEntry = {
      id: crypto.randomUUID(),
      activityName,
      date: new Date().toISOString(),
      note: practiceNote.trim(),
    };
    const updated = {
      ...data,
      practices: [entry, ...data.practices].slice(0, 50),
    };
    await saveData(updated);
    setPracticeNote('');
    setSelectedActivity('');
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
            Self-Care Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private inventory of practices that support you. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* Log a practice */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-3">Log a practice</h2>
          <select
            value={selectedActivity}
            onChange={e => setSelectedActivity(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none mb-3"
          >
            <option value="">Select activity (or general)</option>
            {data.activities.map(a => (
              <option key={a.id} value={a.name}>{a.name}</option>
            ))}
          </select>
          <textarea
            placeholder="Optional note about how it went or what you noticed"
            value={practiceNote}
            onChange={e => setPracticeNote(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
          />
          <button
            onClick={logPractice}
            disabled={saving}
            className="mt-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Log Practice'}
          </button>
        </div>

        {/* Add activity */}
        <div className="mt-6 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-4">Add a self-care activity</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Activity name"
              value={newActivity.name}
              onChange={e => setNewActivity({ ...newActivity, name: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
            <select
              value={newActivity.category}
              onChange={e => setNewActivity({ ...newActivity, category: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <textarea
            placeholder="Brief description (optional)"
            value={newActivity.description}
            onChange={e => setNewActivity({ ...newActivity, description: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
          />
          <input
            type="text"
            placeholder="When it helps (e.g., after stress, before sleep)"
            value={newActivity.whenItHelps}
            onChange={e => setNewActivity({ ...newActivity, whenItHelps: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
          />
          <textarea
            placeholder="Private notes (optional)"
            value={newActivity.notes}
            onChange={e => setNewActivity({ ...newActivity, notes: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
          />
          <button
            onClick={addActivity}
            disabled={saving || !newActivity.name.trim()}
            className="mt-4 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Add Activity'}
          </button>
        </div>

        {/* Suggested */}
        <div className="mt-6 text-sm text-gray-500">
          <p className="mb-2">Ideas to get started (examples only):</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_ACTIVITIES.map(item => (
              <span key={item} className="bg-gray-900 border border-gray-800 px-2 py-1 rounded text-xs">
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Activities list */}
        <div className="mt-8">
          <h2 className="font-semibold mb-4">Your activities</h2>
          {data.activities.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No activities saved yet. Add ones that support you.</p>
          ) : (
            <div className="space-y-4">
              {data.activities.map(activity => (
                <div key={activity.id} className="bg-gray-900/70 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{activity.name}</h3>
                      <p className="text-sm text-ryvynn-cyan">{activity.category}</p>
                    </div>
                    <button
                      onClick={() => removeActivity(activity.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>
                  {activity.description && (
                    <p className="mt-3 text-sm text-gray-300">{activity.description}</p>
                  )}
                  {activity.whenItHelps && (
                    <p className="mt-2 text-sm text-gray-400">Helps when: {activity.whenItHelps}</p>
                  )}
                  {activity.notes && (
                    <p className="mt-2 text-sm text-gray-500 italic">{activity.notes}</p>
                  )}
                  <p className="mt-3 text-xs text-gray-600">
                    Added {new Date(activity.dateAdded).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent practices */}
        {data.practices.length > 0 && (
          <div className="mt-10">
            <h2 className="font-semibold mb-4">Recent practices</h2>
            <div className="space-y-3">
              {data.practices.slice(0, 10).map(p => (
                <div key={p.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{p.activityName}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(p.date).toLocaleDateString()}
                    </span>
                  </div>
                  {p.note && <p className="mt-1 text-gray-400">{p.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 text-center text-xs text-gray-600">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </div>
      </div>
    </div>
  );
}
