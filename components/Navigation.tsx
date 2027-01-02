'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/contexts/I18nContext';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SignIn } from '@/components/auth/SignIn';
import { SignUp } from '@/components/auth/SignUp';

export function Navigation() {
  const { t, tf } = useI18n();
  const { user, profile, signOut, loading } = useAuth();
  const pathname = usePathname();
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: t('home') },
    { href: '/sanctuary', label: 'Sanctuary' },
    { href: '/wall', label: t('wall') },
    { href: '/crisis', label: t('crisis') },
    ...(user ? [
      { href: '/dashboard', label: tf('dashboard'), protected: true },
      { href: '/toolkit', label: 'Toolkit' },
      { href: '/safety-plan', label: 'Safety Plan' },
      { href: '/checkin', label: 'Check-in' },
      { href: '/notes', label: 'Notes' },
      { href: '/recovery', label: 'Recovery' },
      { href: '/gratitude', label: 'Gratitude' },
      { href: '/triggers', label: 'Triggers' },
      { href: '/insights', label: 'Insights' },
      { href: '/meditation', label: 'Meditation' },
      { href: '/regulation', label: 'Regulation' },
      { href: '/values', label: 'Values' },
      { href: '/boundaries', label: 'Boundaries' },
      { href: '/compassion', label: 'Compassion' },
      { href: '/sleep', label: 'Sleep' },
      { href: '/network', label: 'Network' },
      { href: '/selfcare', label: 'Self-Care' },
      { href: '/goals', label: 'Goals' },
      { href: '/habits', label: 'Habits' },
      { href: '/thoughts', label: 'Thoughts' },
      { href: '/strengths', label: 'Strengths' },
      { href: '/coping', label: 'Coping Skills' },
      { href: '/sensations', label: 'Sensations' },
      { href: '/relapse', label: 'Relapse Prevention' },
      { href: '/forgiveness', label: 'Forgiveness' },
      { href: '/activation', label: 'Activation' },
      { href: '/exposure', label: 'Exposure' },
      { href: '/anger', label: 'Anger & Impulse' },
      { href: '/grief', label: 'Grief & Loss' },
      { href: '/identity', label: 'Identity' },
      { href: '/selftalk', label: 'Self-Talk' },
      { href: '/bodyimage', label: 'Body Image' },
      { href: '/relationships', label: 'Relationships' },
      { href: '/communication', label: 'Communication' },
      { href: '/trauma', label: 'Trauma' },
      { href: '/hope', label: 'Hope' },
      { href: '/narrative', label: 'Narrative' },
      { href: '/letters', label: 'Unsent Letters' },
      { href: '/problems', label: 'Problem-Solving' },
      { href: '/capacity', label: 'Capacity & Energy' },
      { href: '/evening', label: 'Evening Review' },
      { href: '/tolerance', label: 'Window of Tolerance' },
      { href: '/parts', label: 'Parts Work' },
      { href: '/act', label: 'Acceptance & Commitment' },
      { href: '/experiments', label: 'Behavioral Experiments' },
      { href: '/beliefs', label: 'Core Beliefs' },
      { href: '/modes', label: 'Schema Modes' },
      { href: '/chain', label: 'Chain Analysis' },
      { href: '/healthy-adult', label: 'Healthy Adult' },
      { href: '/resourcing', label: 'Resourcing' },
      { href: '/weekly', label: 'Weekly Review' },
      { href: '/morning', label: 'Morning Intention' },
      { href: '/worry', label: 'Worry Containment' },
      { href: '/acceptance', label: 'Radical Acceptance' },
      { href: '/opposite-action', label: 'Opposite Action' },
      { href: '/interpersonal', label: 'Interpersonal Effectiveness' },
      { href: '/distress', label: 'Distress Tolerance' },
      { href: '/wisemind', label: 'Wise Mind' },
      { href: '/checkfacts', label: 'Check the Facts' },
      { href: '/validation', label: 'Validation Practice' },
      { href: '/abc', label: 'ABC Model' },
      { href: '/soothing', label: 'Self-Soothing Kit' },
      { href: '/metta', label: 'Loving-Kindness (Metta)' },
      { href: '/bodyscan', label: 'Body Scan' },
      { href: '/rain', label: 'RAIN Practice' },
      { href: '/breath', label: 'Mindful Breathing' },
      { href: '/pmr', label: 'Progressive Muscle Relaxation' },
      { href: '/imagery', label: 'Visualization & Imagery' },
      { href: '/aftercare', label: 'Crisis Aftercare' },
      { href: '/movement', label: 'Embodied Practices & Movement' },
      { href: '/sessions', label: 'Therapy Session Notes' },
      { href: '/anchors', label: 'Quick Anchors' },
      { href: '/urgesurfing', label: 'Urge Surfing' },
      { href: '/monitoring', label: 'Self-Monitoring' },
      { href: '/emotions', label: 'Emotions & Feelings' },
      { href: '/defusion', label: 'Cognitive Defusion' },
      { href: '/shame', label: 'Shame Resilience' },
      { href: '/appreciation', label: 'Self-Appreciation' },
      { href: '/bestself', label: 'Best Possible Self' },
      { href: '/savoring', label: 'Savoring' },
      { href: '/curiosity', label: 'Curiosity & Learning' },
      { href: '/awe', label: 'Awe & Wonder' },
      { href: '/flow', label: 'Flow & Engagement' },
      { href: '/nature', label: 'Nature Connection' },
      { href: '/creativity', label: 'Creativity & Expression' },
      { href: '/play', label: 'Playfulness & Spontaneity' },
      { href: '/music', label: 'Music & Sound' },
      { href: '/humor', label: 'Humor & Laughter' },
      { href: '/kindness', label: 'Kindness & Generosity' },
      { href: '/meaning', label: 'Meaning-Making & Purpose' },
      { href: '/legacy', label: 'Legacy & Contribution' },
      { href: '/dreams', label: 'Dreams & Symbols' },
      { href: '/shadow', label: 'Shadow Work & Integration' },
      { href: '/innercritic', label: 'Inner Critic Dialogue' },
      { href: '/innerchild', label: 'Inner Child Dialogue' },
      { href: '/futureself', label: 'Future Self Dialogue' },
      { href: '/pastself', label: 'Past Self Dialogue' },
      { href: '/intuition', label: 'Intuition & Inner Wisdom' },
      { href: '/selftrust', label: 'Self-Trust & Inner Authority' },
      { href: '/leadership', label: 'Self-Leadership & Agency' },
      { href: '/efficacy', label: 'Self-Efficacy & Mastery' },
      { href: '/dialectical', label: 'Dialectical Thinking & Both/And' },
      { href: '/compassion-break', label: 'Compassion Break Practice' },
      { href: '/self-kindness', label: 'Self-Kindness Practice' },
      { href: '/self-letter', label: 'Compassionate Letter to Self' },
      { href: '/mantra', label: 'Personal Mantra & Affirmation' },
      { href: '/joy', label: 'Moments of Joy & Pleasure' },
      { href: '/courage', label: 'Moments of Courage & Bravery' },
      { href: '/vulnerability', label: 'Moments of Vulnerability & Authentic Openness' },
      { href: '/connection', label: 'Moments of Connection & Belonging' },
      { href: '/stillness', label: 'Moments of Stillness & Inner Peace' },
      { href: '/presence', label: 'Moments of Presence & Mindful Awareness' },
      { href: '/delight', label: 'Moments of Delight & Lightness' },
      { href: '/contentment', label: 'Moments of Contentment & Fulfillment' },
      { href: '/agency', label: 'Moments of Agency & Empowerment' },
      { href: '/growth', label: 'Moments of Growth & Learning' },
      { href: '/lettinggo', label: 'Moments of Letting Go & Release' },
      { href: '/integration', label: 'Moments of Integration & Wholeness' },
      { href: '/clarity', label: 'Moments of Clarity & Discernment' },
      { href: '/rest', label: 'Moments of Rest & Restoration' },
      { href: '/wonder', label: 'Moments of Wonder & Curiosity' },
      { href: '/openness', label: 'Moments of Openness & Receptivity' },
      { href: '/authenticity', label: 'Moments of Authenticity & True Expression' },
      { href: '/enoughness', label: 'Moments of Enoughness & Sufficiency' },
      { href: '/vitality', label: 'Moments of Vitality & Aliveness' },
      { href: '/peace', label: 'Moments of Peace & Calm' },
      { href: '/freedom', label: 'Moments of Freedom & Choice' },
      { href: '/belonging', label: 'Moments of Belonging & Connection' },
      { href: '/safety-moments', label: 'Moments of Safety & Groundedness' },
      { href: '/resilience', label: 'Moments of Resilience & Bounce-Back' },
      { href: '/hope-moments', label: 'Moments of Hope & Possibility' },
      { href: '/selftrust', label: 'Moments of Self-Trust & Inner Confidence' },
      { href: '/selfcompassion', label: 'Moments of Self-Compassion & Inner Kindness' },
      { href: '/selfvalidation', label: 'Moments of Self-Validation & Inner Affirmation' },
      { href: '/selfforgiveness', label: 'Moments of Self-Forgiveness & Release' },
      { href: '/selfworth', label: 'Moments of Self-Worth & Intrinsic Value' },
      { href: '/selflove', label: 'Moments of Self-Love & Nurturing Care' },
      { href: '/selfacceptance', label: 'Moments of Self-Acceptance & Embracing the Whole' },
      { href: '/selfrespect', label: 'Moments of Self-Respect & Honoring Your Dignity' },
      { href: '/selfconnection', label: 'Moments of Self-Connection & Inner Relationship' },
      { href: '/selfdiscovery', label: 'Moments of Self-Discovery & Personal Exploration' },
      { href: '/selfintegration', label: 'Moments of Self-Integration & Wholeness' },
      { href: '/selfalignment', label: 'Moments of Self-Alignment & Congruence' },
      { href: '/selfawareness', label: 'Moments of Self-Awareness & Insight' },
      { href: '/selfexpression', label: 'Moments of Self-Expression & Authentic Voice' },
      { href: '/selfcelebration', label: 'Moments of Self-Celebration & Honoring Wins' },
      { href: '/selfempowerment', label: 'Moments of Self-Empowerment & Claiming Personal Power' },
      { href: '/selfnurturing', label: 'Moments of Self-Nurturing & Tender Care' },
      { href: '/selfpresence', label: 'Moments of Self-Presence & Being With Myself' },
      { href: '/selfreassurance', label: 'Moments of Self-Reassurance & Inner Soothing Voice' },
      { href: '/selfallowance', label: 'Moments of Self-Allowance & Inner Permission' },
      { href: '/selfjoy', label: 'Moments of Self-Joy & Delight in Being Me' },
      { href: '/selfgentleness', label: 'Moments of Self-Gentleness & Softening Toward Myself' },
      { href: '/selfencouragement', label: 'Moments of Self-Encouragement & Inner Cheerleading' },
      { href: '/selfsupport', label: 'Moments of Self-Support & Inner Ally' },
      { href: '/selfadvocacy', label: 'Moments of Self-Advocacy & Honoring My Voice' },
      { href: '/selfintegrity', label: 'Moments of Self-Integrity & Keeping Promises to Myself' },
      { href: '/selfconfidence', label: 'Moments of Self-Confidence & Believing in My Capacity' },
      { href: '/selfcourage', label: 'Moments of Self-Courage & Facing Fear with Kindness' },
      { href: '/selfpride', label: 'Moments of Self-Pride & Acknowledging My Growth' },
      { href: '/selfwisdom', label: 'Moments of Self-Wisdom & Inner Guidance' },
      { href: '/selfnourishment', label: 'Moments of Self-Nourishment & Filling My Cup' },
      { href: '/selfrestoration', label: 'Moments of Self-Restoration & Returning to My Center' },
      { href: '/selfwholeness', label: 'Moments of Self-Wholeness & Embracing My Fullness' },
      { href: '/selfgrace', label: 'Moments of Self-Grace & Meeting Myself with Mercy' },
      { href: '/selfloyalty', label: 'Moments of Self-Loyalty & Remaining Faithful to My Own Well-Being' },
      { href: '/selfsovereignty', label: 'Moments of Self-Sovereignty & Claiming My Inner Authority' },
      { href: '/selfstewardship', label: 'Moments of Self-Stewardship & Taking Care of My Inner Life' },
      { href: '/selfdevotion', label: 'Moments of Self-Devotion & Tender Dedication to My Own Becoming' },
      { href: '/selfcuriosity', label: 'Moments of Self-Curiosity & Gentle Inquiry into My Experience' },
      { href: '/selfinquiry', label: 'Moments of Self-Inquiry & Honest Looking into My Experience' },
      { href: '/selfwitnessing', label: 'Moments of Self-Witnessing & Being Present with My Experience' },
      { href: '/selfcompassionresponse', label: 'Moments of Self-Compassion Response & Meeting What I Witness with Kindness' },
      { href: '/selfcomforting', label: 'Moments of Self-Comforting & Offering Care to Myself When I Need It' },
      { href: '/selfsoothingresponse', label: 'Moments of Self-Soothing Response & Offering Comfort When I Need It Most' },
      { href: '/selftenderness', label: 'Moments of Self-Tenderness & Softening Toward My Own Experience' },
      { href: '/selfholding', label: 'Moments of Self-Holding & Staying With Myself in Difficulty' },
      { href: '/selfpermission', label: 'Moments of Self-Permission & Full Allowance for My Needs and Desires' },
      { href: '/selfhonoring', label: 'Moments of Self-Honoring & Treating Myself with Honor, Dignity, and Respect' },
      { href: '/selfcherishing', label: 'Moments of Self-Cherishing & Holding Myself as Precious' },
      { href: '/selfprotection', label: 'Moments of Self-Protection & Honoring My Need for Safety and Care' },
      { href: '/selfsufficiency', label: 'Moments of Self-Sufficiency & Trusting My Own Capacity to Meet My Needs' },
      { href: '/selfhealing', label: 'Moments of Self-Healing & Supporting My Innate Capacity to Recover and Restore' },
      { href: '/selfrest', label: 'Moments of Self-Rest & Allowing Rest and Recovery Without Guilt' },
      { href: '/selfstabilization', label: 'Moments of Self-Stabilization & Returning to Ground When the Nervous System is Activated' },
      { href: '/selfattunement', label: 'Moments of Self-Attunement & Gently Tuning Into My Inner Signals, Needs, and Body Wisdom' },
      { href: '/selfregulation', label: 'Moments of Self-Regulation & Returning to Nervous System Balance' },

      { href: '/selfforgiveness-practice', label: 'Moments of Self-Forgiveness & Releasing Self-Blame' },
      { href: '/selfgratitude', label: 'Moments of Self-Gratitude & Thanking My Own Efforts' },
      { href: '/selfpatience', label: 'Moments of Self-Patience & Compassionate Timing' },

      { href: '/settings', label: tf('settings') },
    ] : []),
  ];

  return (
    <>
      <nav className="border-b border-gray-800 py-3 px-4 md:px-6 bg-black/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">

          {/* Logo — BIGGER */}
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity group flex-shrink-0">
            <div className="relative w-14 h-14 md:w-16 md:h-16">
              <img
                src="/assets/dual-flame-logo.png"
                alt="NxX Dual Flame"
                className="w-full h-full object-contain drop-shadow-[0_0_24px_rgba(0,217,255,0.7)] group-hover:drop-shadow-[0_0_36px_rgba(139,92,246,0.9)] transition-all duration-300"
              />
            </div>
            <span className="font-bold text-xl md:text-2xl bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent tracking-wide">
              NxX
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex gap-5 items-center">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-all ${
                  pathname === item.href
                    ? 'text-white font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <LanguageToggle />

            {!loading && (
              <>
                {user ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 hidden md:block">anonymous</span>
                    <button
                      onClick={signOut}
                      className="text-xs text-gray-500 hover:text-white transition-colors"
                    >
                      {t('signOut')}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowSignIn(true)}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {t('signIn')}
                    </button>
                    <button
                      onClick={() => setShowSignUp(true)}
                      className="text-sm px-4 py-1.5 rounded-full border border-ryvynn-cyan/40 text-ryvynn-cyan hover:bg-ryvynn-cyan/10 transition-all font-medium"
                    >
                      stay anonymous, get more
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden text-gray-400 hover:text-white"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 pb-3 border-t border-gray-800 pt-3 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-2 py-1.5 text-sm rounded transition-colors ${
                  pathname === item.href ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <>
                <button
                  onClick={() => { setShowSignIn(true); setMobileOpen(false); }}
                  className="block w-full text-left px-2 py-1.5 text-sm text-gray-400 hover:text-white"
                >
                  {t('signIn')}
                </button>
                <button
                  onClick={() => { setShowSignUp(true); setMobileOpen(false); }}
                  className="block w-full text-left px-2 py-1.5 text-sm text-ryvynn-cyan"
                >
                  stay anonymous, get more →
                </button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Auth Modals */}
      {showSignIn && <SignIn isOpen={showSignIn} onClose={() => setShowSignIn(false)} onSwitchToSignUp={() => { setShowSignIn(false); setShowSignUp(true); }} />}
      {showSignUp && <SignUp isOpen={showSignUp} onClose={() => setShowSignUp(false)} onSwitchToSignIn={() => { setShowSignUp(false); setShowSignIn(true); }} />}
    </>
  );
}
