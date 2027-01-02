'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_HONORING_KEY = 'nxx-private-selfhonoring-encrypted';

interface SelfHonoringEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIHonoredOrChoseToTreatWithHonor: string;
  howIHonoredMyself: string;
  whatHonoringLookedOrFeltLike: string;
  resistanceOrUrgeToDisrespectOrDiminish: string;
  intensityOfHonoringOrDignity: string;
  whatHelpedOfferHonor: string;
  barriersOrInternalConflict: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrSenseOfBeingHonored: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Honoring & Treating Myself with Honor, Dignity, and Respect vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfHonoringPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfHonoringEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIHonoredOrChoseToTreatWithHonor: '',
    howIHonoredMyself: '',
    whatHonoringLookedOrFeltLike: '',
    resistanceOrUrgeToDisrespectOrDiminish: '',
    intensityOfHonoringOrDignity: '',
    whatHelpedOfferHonor: '',
    barriersOrInternalConflict: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrSenseOfBeingHonored: '',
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
      if (!user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(SELF_HONORING_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfhonoring entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required to save privately on this device.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: SelfHonoringEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_HONORING_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatIHonoredOrChoseToTreatWithHonor: '',
        howIHonoredMyself: '',
        whatHonoringLookedOrFeltLike: '',
        resistanceOrUrgeToDisrespectOrDiminish: '',
        intensityOfHonoringOrDignity: '',
        whatHelpedOfferHonor: '',
        barriersOrInternalConflict: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrSenseOfBeingHonored: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Saved privately on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  // ... rest of the component continues with form UI and display as implemented locally
