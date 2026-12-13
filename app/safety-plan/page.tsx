'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SAFETY_PLAN_KEY = 'nxx-safety-plan-encrypted';

interface SafetyPlan {
  warningSigns: string;
  internalCoping: string;
  socialDistraction: string;
  peopleToHelp: string;
  professionals: string;
  environmentSafe: string;
  updatedAt: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your Safety Plan encryption.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function SafetyPlanPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [plan, setPlan] = useState<SafetyPlan>({
    warningSigns: '',
    internalCoping: '',
    socialDistraction: '',
    peopleToHelp: '',
    professionals: '',
    environmentSafe: '',
    updatedAt: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const loadPlan = async () => {
      try {
        const encrypted = localStorage.getItem(SAFETY_PLAN_KEY);
        if (!encrypted) {
          setLoading(false);
          return;
        }
        const passphrase = getOrSetPassphrase();
        if (!passphrase) {
          setMessage('Passphrase required to load your Safety Plan.');
          setLoading(false);
          return;
        }
        const decrypted = await decrypt(encrypted, passphrase);
        const parsed = JSON.parse(decrypted) as SafetyPlan;
        setPlan(parsed);
      } catch (err) {
        console.error('Failed to load safety plan', err);
        setMessage('Unable to decrypt existing plan. You may start fresh.');
      } finally {
        setLoading(false);
      }
    };
    loadPlan();
  }, [user]);

  const handleChange = (field: keyof SafetyPlan, value: string) => {
    setPlan((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!user || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('A passphrase is required to encrypt your Safety Plan. It stays only on this device.');
        setSaving(false);
        return;
      }
      const toSave: SafetyPlan = { ...plan, updatedAt: new Date().toISOString() };
      const encrypted = await encrypt(JSON.stringify(toSave), passphrase);
      localStorage.setItem(SAFETY_PLAN_KEY, encrypted);
      setPlan(toSave);
      setMessage('Safety Plan saved securely on this device only.');
    } catch (err) {
      console.error(err);
      setMessage('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    if (!confirm('Permanently clear your Safety Plan from this device? This cannot be undone.')) return;
    localStorage.removeItem(SAFETY_PLAN_KEY);
    setPlan({
      warningSigns: '',
      internalCoping: '',
      socialDistraction: '',
      peopleToHelp: '',
      professionals: '',
      environmentSafe: '',
      updatedAt: '',
    });
    setMessage('Safety Plan cleared from this device.');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Safety Plan…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white py-8 px-4 md:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
          <Link href="/crisis" className="text-sm text-red-400 hover:text-red-300">
            Crisis Resources
          </Link>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
          Private Safety Plan
        </h1>
        <p className="text-gray-400 mb-6">
          A personal, device-only plan you can return to in difficult moments. Nothing is sent to any server.
        </p>

        <PrivacyAssurance />

        {message && (
          <div className="my-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <div className="space-y-6 mt-6">
          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              1. Warning Signs
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Thoughts, images, moods, situations, or behaviors that signal a crisis may be developing.
            </p>
            <textarea
              value={plan.warningSigns}
              onChange={(e) => handleChange('warningSigns', e.target.value)}
              rows={4}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="e.g., Isolating, racing thoughts, feeling hopeless, specific triggers..."
            />
          </section>

          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              2. Internal Coping Strategies
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Things you can do on your own to distract or soothe without contacting others.
            </p>
            <textarea
              value={plan.internalCoping}
              onChange={(e) => handleChange('internalCoping', e.target.value)}
              rows={4}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="e.g., 4-7-8 breathing, cold shower, walk, music, grounding toolkit..."
            />
          </section>

          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              3. People & Places for Distraction
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Social settings or people who can help take your mind off things (not necessarily for crisis support).
            </p>
            <textarea
              value={plan.socialDistraction}
              onChange={(e) => handleChange('socialDistraction', e.target.value)}
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="Names, places, activities..."
            />
          </section>

          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              4. People I Can Ask for Help
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Trusted people who know about your struggles and can offer support.
            </p>
            <textarea
              value={plan.peopleToHelp}
              onChange={(e) => handleChange('peopleToHelp', e.target.value)}
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="Name + how to reach them..."
            />
          </section>

          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              5. Professionals & Agencies
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Clinicians, hotlines, or services. 988 is always available.
            </p>
            <textarea
              value={plan.professionals}
              onChange={(e) => handleChange('professionals', e.target.value)}
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="Therapist, 988, local crisis line, etc."
            />
          </section>

          <section>
            <label className="block text-sm font-semibold text-white mb-2">
              6. Making the Environment Safer
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Steps to reduce access to means of harm (means restriction).
            </p>
            <textarea
              value={plan.environmentSafe}
              onChange={(e) => handleChange('environmentSafe', e.target.value)}
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:border-ryvynn-cyan focus:outline-none"
              placeholder="e.g., Store medications safely, remove or lock means..."
            />
          </section>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 px-6 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving…' : 'Save Safety Plan'}
          </button>
          <button
            onClick={handleClear}
            className="px-6 py-3 border border-gray-700 text-gray-400 rounded-lg hover:border-red-500 hover:text-red-400 transition"
          >
            Clear Plan
          </button>
        </div>

        {plan.updatedAt && (
          <p className="text-xs text-gray-500 mt-4 text-center">
            Last updated: {new Date(plan.updatedAt).toLocaleString()}
          </p>
        )}

        <div className="mt-10 p-4 bg-gray-900/50 border border-gray-800 rounded-xl text-sm text-gray-400">
          <p className="font-semibold text-white mb-2">How this stays private</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Stored only in this browser’s localStorage</li>
            <li>Encrypted with your device-only passphrase (AES-256-GCM + PBKDF2)</li>
            <li>Never sent to NxX servers or any third party</li>
            <li>Lost if you clear site data or switch devices — by design</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
