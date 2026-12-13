'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { useI18n } from '@/contexts/I18nContext';

type Technique = 'breathing' | 'sensory' | 'box' | 'affirmations';

const AFFIRMATIONS = [
  'You are safe in this moment.',
  'This feeling will pass. You have survived every hard moment so far.',
  'You do not have to be okay right now. Being here is enough.',
  'Your body is trying to protect you. You can thank it and still choose calm.',
  'One breath. Then the next. That is all that is required.',
  'You are allowed to rest. You are allowed to take up space.',
  'The darkness does not erase the light you have already carried.',
  'You are not your worst moment. You are the one who keeps going.',
];

export default function ToolkitPage() {
  const { tf } = useI18n();
  const [active, setActive] = useState<Technique | null>(null);
  const [sensoryStep, setSensoryStep] = useState(0);
  const [affirmationIndex, setAffirmationIndex] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathScale, setBreathScale] = useState(1);

  // Simple box breathing cycle
  useEffect(() => {
    if (active !== 'box') return;
    const cycle = async () => {
      setBreathPhase('inhale');
      setBreathScale(1.4);
      await new Promise(r => setTimeout(r, 4000));
      setBreathPhase('hold');
      await new Promise(r => setTimeout(r, 4000));
      setBreathPhase('exhale');
      setBreathScale(1);
      await new Promise(r => setTimeout(r, 4000));
      setBreathPhase('hold');
      await new Promise(r => setTimeout(r, 4000));
    };
    const interval = setInterval(cycle, 16000);
    cycle();
    return () => clearInterval(interval);
  }, [active]);

  const sensoryPrompts = [
    'Name 5 things you can see around you.',
    'Name 4 things you can touch or feel.',
    'Name 3 things you can hear.',
    'Name 2 things you can smell.',
    'Name 1 thing you can taste.',
  ];

  const nextAffirmation = useCallback(() => {
    setAffirmationIndex(i => (i + 1) % AFFIRMATIONS.length);
  }, []);

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-3">
            Grounding Toolkit
          </h1>
          <p className="text-lg text-gray-400">
            Instant, private regulation tools. Nothing is saved. Nothing is tracked.
          </p>
        </div>

        <PrivacyAssurance />

        <div className="grid grid-cols-2 gap-4 mb-10">
          <button
            onClick={() => setActive(active === 'breathing' ? null : 'breathing')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              active === 'breathing'
                ? 'border-ryvynn-cyan bg-ryvynn-cyan/10'
                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
            }`}
          >
            <div className="text-3xl mb-2">🌬️</div>
            <h3 className="font-bold text-white">4-7-8 Breathing</h3>
            <p className="text-xs text-gray-500 mt-1">Parasympathetic activation</p>
          </button>

          <button
            onClick={() => setActive(active === 'sensory' ? null : 'sensory')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              active === 'sensory'
                ? 'border-ryvynn-purple bg-ryvynn-purple/10'
                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
            }`}
          >
            <div className="text-3xl mb-2">👁️</div>
            <h3 className="font-bold text-white">5-4-3-2-1 Sensory</h3>
            <p className="text-xs text-gray-500 mt-1">Return to the present</p>
          </button>

          <button
            onClick={() => setActive(active === 'box' ? null : 'box')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              active === 'box'
                ? 'border-ryvynn-cyan bg-ryvynn-cyan/10'
                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
            }`}
          >
            <div className="text-3xl mb-2">⬜</div>
            <h3 className="font-bold text-white">Box Breathing</h3>
            <p className="text-xs text-gray-500 mt-1">Equal-count calm</p>
          </button>

          <button
            onClick={() => setActive(active === 'affirmations' ? null : 'affirmations')}
            className={`p-5 rounded-xl border-2 text-left transition-all ${
              active === 'affirmations'
                ? 'border-ryvynn-purple bg-ryvynn-purple/10'
                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
            }`}
          >
            <div className="text-3xl mb-2">💬</div>
            <h3 className="font-bold text-white">Gentle Affirmations</h3>
            <p className="text-xs text-gray-500 mt-1">Words that hold space</p>
          </button>
        </div>

        {active === 'breathing' && (
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">4-7-8 Breathing</h2>
            <p className="text-gray-400 mb-6">
              Inhale quietly through the nose for 4 counts. Hold for 7. Exhale completely through the mouth for 8. Repeat 4 cycles.
            </p>
            <div className="flex justify-center mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-ryvynn-cyan/30 to-ryvynn-purple/30 flex items-center justify-center animate-pulse">
                <span className="text-4xl">🌬️</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              For the full guided visual with dual-flame sync, this technique is also available in crisis pathways.
            </p>
          </div>
        )}

        {active === 'sensory' && (
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">5-4-3-2-1 Sensory Grounding</h2>
            <p className="text-center text-gray-400 mb-6">Move through each step at your own pace. Nothing is recorded.</p>
            <div className="bg-black/40 rounded-xl p-6 text-center min-h-[120px] flex items-center justify-center">
              <p className="text-xl text-white">{sensoryPrompts[sensoryStep]}</p>
            </div>
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={() => setSensoryStep(s => Math.max(0, s - 1))}
                disabled={sensoryStep === 0}
                className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setSensoryStep(s => Math.min(4, s + 1))}
                disabled={sensoryStep === 4}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <p className="text-center text-xs text-gray-500 mt-4">Step {sensoryStep + 1} of 5</p>
          </div>
        )}

        {active === 'box' && (
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Box Breathing</h2>
            <p className="text-gray-400 mb-6">Inhale 4 · Hold 4 · Exhale 4 · Hold 4. Continuous cycle.</p>
            <div className="flex justify-center mb-4">
              <div
                className="w-40 h-40 rounded-2xl bg-gradient-to-br from-ryvynn-cyan/20 to-ryvynn-purple/20 border border-ryvynn-cyan/40 flex items-center justify-center transition-transform duration-1000"
                style={{ transform: `scale(${breathScale})` }}
              >
                <span className="text-2xl font-bold text-white capitalize">{breathPhase}</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">Follow the expanding and contracting square.</p>
          </div>
        )}

        {active === 'affirmations' && (
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Gentle Affirmations</h2>
            <div className="min-h-[100px] flex items-center justify-center mb-6">
              <p className="text-xl text-white leading-relaxed px-4">
                {AFFIRMATIONS[affirmationIndex]}
              </p>
            </div>
            <button
              onClick={nextAffirmation}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-white font-medium hover:opacity-90 transition"
            >
              Next affirmation
            </button>
            <p className="text-xs text-gray-500 mt-4">These rotate only while you are on this page. Nothing is stored.</p>
          </div>
        )}

        <div className="mt-12 text-center space-y-4">
          <Link
            href="/crisis"
            className="inline-block px-6 py-3 rounded-xl border border-ryvynn-cyan/40 text-ryvynn-cyan hover:bg-ryvynn-cyan/10 transition"
          >
            Crisis resources (988 & more)
          </Link>
          <div>
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-300">
              ← Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
