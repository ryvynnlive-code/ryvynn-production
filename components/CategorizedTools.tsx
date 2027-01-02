'use client';

import Link from 'next/link';
import { useState } from 'react';

interface Tool {
  href: string;
  icon: string;
  title: string;
  subtitle: string;
}

interface Category {
  id: string;
  title: string;
  icon: string;
  description: string;
  tools: Tool[];
}

const CATEGORIES: Category[] = [
  {
    id: 'core',
    title: 'Immediate Support',
    icon: '🛡️',
    description: 'Start here when you need help now',
    tools: [
      { href: '/guardian', icon: '🛡️', title: 'Guardian', subtitle: 'AI support' },
      { href: '/toolkit', icon: '🌿', title: 'Toolkit', subtitle: 'Grounding tools' },
      { href: '/safety-plan', icon: '🛡️', title: 'Safety Plan', subtitle: 'Private crisis plan' },
      { href: '/crisis', icon: '🚨', title: 'Crisis Resources', subtitle: 'External help' },
    ],
  },
  {
    id: 'journals',
    title: 'Private Journals',
    icon: '📔',
    description: 'Daily anchors and free writing',
    tools: [
      { href: '/journal', icon: '📔', title: 'Journal', subtitle: 'Private entries' },
      { href: '/notes', icon: '📝', title: 'Notes', subtitle: 'Freeform vault' },
      { href: '/checkin', icon: '⚓', title: 'Check-in', subtitle: 'Daily mood anchor' },
      { href: '/eternity', icon: '🌌', title: 'Eternity Vault', subtitle: 'Time-locked messages' },
      { href: '/recovery', icon: '🌿', title: 'Recovery', subtitle: 'Day counter & coping' },
      { href: '/gratitude', icon: '🌟', title: 'Gratitude', subtitle: 'Wins log' },
      { href: '/evening', icon: '🌙', title: 'Evening Review', subtitle: 'Daily integration' },
      { href: '/morning', icon: '🌅', title: 'Morning Intention', subtitle: 'Anchor the day' },
      { href: '/peace', icon: '🕊️', title: 'Peace & Calm', subtitle: 'Moments of stillness' },
      { href: '/freedom', icon: '🔓', title: 'Freedom & Choice', subtitle: 'Moments of agency' },
      { href: '/belonging', icon: '🤝', title: 'Belonging & Connection', subtitle: 'Moments of connection' },
      { href: '/safety-moments', icon: '🛡️', title: 'Safety & Groundedness', subtitle: 'Moments of security' },
      { href: '/resilience', icon: '💪', title: 'Resilience & Bounce-Back', subtitle: 'Moments of strength' },
      { href: '/selftrust', icon: '🤝', title: 'Self-Trust & Inner Confidence', subtitle: 'Moments of trusting yourself' },
      { href: '/selfcompassion', icon: '💛', title: 'Self-Compassion & Inner Kindness', subtitle: 'Moments of offering yourself care' },
      { href: '/selfvalidation', icon: '✅', title: 'Self-Validation & Inner Affirmation', subtitle: 'Moments of affirming your experience' },
      { href: '/selfforgiveness', icon: '🕊️', title: 'Self-Forgiveness & Release', subtitle: 'Moments of releasing self-blame' },
      { href: '/selfworth', icon: '💎', title: 'Self-Worth & Intrinsic Value', subtitle: 'Moments of inherent worth' },
      { href: '/selflove', icon: '💖', title: 'Self-Love & Nurturing Care', subtitle: 'Moments of offering yourself love' },
      { href: '/selfacceptance', icon: '🤗', title: 'Self-Acceptance & Embracing the Whole', subtitle: 'Moments of accepting all of you' },
      { href: '/selfrespect', icon: '👑', title: 'Self-Respect & Honoring Your Dignity', subtitle: 'Moments of regarding yourself with dignity' },
      { href: '/selfconnection', icon: '🔗', title: 'Self-Connection & Inner Relationship', subtitle: 'Moments of turning toward yourself' },
      { href: '/selfdiscovery', icon: '🔍', title: 'Self-Discovery & Personal Exploration', subtitle: 'Moments of noticing new insights about yourself' },
      { href: '/selfintegration', icon: '🧩', title: 'Self-Integration & Wholeness', subtitle: 'Moments of bringing parts together' },
      { href: '/selfalignment', icon: '🎯', title: 'Self-Alignment & Congruence', subtitle: 'Moments of acting in harmony with your truth' },
      { href: '/selfawareness', icon: '👁️', title: 'Self-Awareness & Insight', subtitle: 'Moments of noticing and insight' },
      { href: '/selfexpression', icon: '🗣️', title: 'Self-Expression & Authentic Voice', subtitle: 'Moments of true self showing up' },
      { href: '/selfcelebration', icon: '🎉', title: 'Self-Celebration & Honoring Wins', subtitle: 'Noticing and receiving what you have done' },
      { href: '/selfempowerment', icon: '⚡', title: 'Self-Empowerment & Claiming Personal Power', subtitle: 'Moments of agency and strength' },
      { href: '/selfnurturing', icon: '🌱', title: 'Self-Nurturing & Tender Care', subtitle: 'Moments of gentle self-support' },
      { href: '/selfpresence', icon: '👁️‍🗨️', title: 'Self-Presence & Being With Myself', subtitle: 'Moments of staying present with your experience' },
      { href: '/selfreassurance', icon: '🫶', title: 'Self-Reassurance & Inner Soothing Voice', subtitle: 'Moments of offering yourself gentle reassurance' },
      { href: '/selfallowance', icon: '🕊️', title: 'Self-Allowance & Inner Permission', subtitle: 'Moments of giving yourself permission' },
      { href: '/selfjoy', icon: '✨', title: 'Self-Joy & Delight in Being Me', subtitle: 'Moments of savoring joy and pleasure in being you' },
      { href: '/selfgentleness', icon: '🤍', title: 'Self-Gentleness & Softening', subtitle: 'Moments of kindness and softening toward yourself' },
      { href: '/selfencouragement', icon: '💪', title: 'Self-Encouragement & Inner Cheerleading', subtitle: 'Moments of supporting and cheering yourself on' },
      { href: '/selfsupport', icon: '🤝', title: 'Self-Support & Inner Ally', subtitle: 'Moments of being your own ally' },
      { href: '/selfadvocacy', icon: '📢', title: 'Self-Advocacy & Honoring My Voice', subtitle: 'Moments of speaking up for your needs and boundaries' },
      { href: '/selfconfidence', icon: '💎', title: 'Self-Confidence & Believing in My Capacity', subtitle: 'Moments of trusting your ability to handle what arises' },
      { href: '/selfintegrity', icon: '⚖️', title: 'Self-Integrity & Keeping Promises', subtitle: 'Moments of acting in alignment with your values' },
      { href: '/selfcourage', icon: '🦁', title: 'Self-Courage & Facing Fear with Kindness', subtitle: 'Moments of moving toward what matters despite fear' },
      { href: '/selfpride', icon: '🌟', title: 'Self-Pride & Acknowledging My Growth', subtitle: 'Honoring effort, progress, and capacity' },
      { href: '/selfwisdom', icon: '🦉', title: 'Self-Wisdom & Inner Guidance', subtitle: 'Moments of listening to and honoring your inner knowing' },
      { href: '/selfnourishment', icon: '🍵', title: 'Self-Nourishment & Filling My Cup', subtitle: 'Moments of replenishing and caring for yourself' },
      { href: '/selfrestoration', icon: '🕊️', title: 'Self-Restoration & Returning to My Center', subtitle: 'Moments of restoring balance and returning to center' },
      { href: '/selfwholeness', icon: '🌕', title: 'Self-Wholeness & Embracing My Fullness', subtitle: 'Moments of embracing all parts and resting in inherent wholeness' },
      { href: '/selfgrace', icon: '🕊️', title: 'Self-Grace & Meeting Myself with Mercy', subtitle: 'Moments of offering kindness and mercy to my imperfections' },
      { href: '/selfloyalty', icon: '🛡️', title: 'Self-Loyalty & Remaining Faithful to My Own Well-Being', subtitle: 'Moments of staying true to your needs and healing under pressure' },
      { href: '/selfsovereignty', icon: '👑', title: 'Self-Sovereignty & Claiming My Inner Authority', subtitle: 'Moments of standing in your own authority and choosing from center' },
      { href: '/selfstewardship', icon: '🌱', title: 'Self-Stewardship & Taking Care of My Inner Life', subtitle: 'Moments of tending to and caring for your inner world' },
      { href: '/selfdevotion', icon: '💖', title: 'Self-Devotion & Tender Dedication to My Own Becoming', subtitle: 'Moments of offering steady, devoted care to your growth and well-being' },
      { href: '/selfcuriosity', icon: '🔍', title: 'Self-Curiosity & Gentle Inquiry', subtitle: 'Moments of meeting your experience with open, non-judgmental curiosity' },
      { href: '/selfinquiry', icon: '🔎', title: 'Self-Inquiry & Honest Looking', subtitle: 'Moments of gently turning toward your experience with honesty and openness' },
      { href: '/selfwitnessing', icon: '👁️', title: 'Self-Witnessing & Being Present', subtitle: 'Moments of staying with your experience as it is, without fixing or escaping' },
      { href: '/selfcompassionresponse', icon: '💚', title: 'Self-Compassion Response', subtitle: 'Moments of meeting what you witness with kindness and tenderness' },
      { href: '/selfcomforting', icon: '🤗', title: 'Self-Comforting & Offering Care', subtitle: 'Moments of offering comfort and holding to yourself when you need it' },
      { href: '/selfsoothingresponse', icon: '🌿', title: 'Self-Soothing Response', subtitle: 'Moments of offering gentle comfort and soothing when you need it most' },
      { href: '/selftenderness', icon: '🌸', title: 'Self-Tenderness', subtitle: 'Moments of softening and offering tender care toward your own experience' },
      { href: '/selfholding', icon: '🫂', title: 'Self-Holding', subtitle: 'Moments of staying with yourself in difficulty' },
      { href: '/selfpermission', icon: '✅', title: 'Self-Permission', subtitle: 'Moments of giving yourself full allowance for your needs and desires' },
      { href: '/selfhonoring', icon: '🏅', title: 'Self-Honoring', subtitle: 'Moments of treating yourself with honor, dignity, and respect' },
      { href: '/selfcherishing', icon: '💎', title: 'Self-Cherishing', subtitle: 'Moments of holding yourself as precious and cherishing your own being' },
      { href: '/selfprotection', icon: '🛡️', title: 'Self-Protection', subtitle: 'Moments of honoring your need for safety, boundaries, and care' },
      { href: '/selfsufficiency', icon: '💪', title: 'Self-Sufficiency', subtitle: 'Moments of trusting your own capacity to meet your needs' },
      { href: '/selfhealing', icon: '🌿', title: 'Self-Healing', subtitle: 'Moments of supporting your innate capacity to recover and restore' },
      { href: '/selfrest', icon: '😴', title: 'Self-Rest', subtitle: 'Moments of allowing rest and recovery without guilt' },
      { href: '/selfstabilization', icon: '⚓', title: 'Self-Stabilization', subtitle: 'Moments of returning to ground when the nervous system is activated' },
      { href: '/selfattunement', icon: '👂', title: 'Self-Attunement', subtitle: 'Moments of gently tuning into inner signals, needs, and body wisdom' },
      { href: '/selfregulation', icon: '⚖️', title: 'Self-Regulation', subtitle: 'Moments of returning to nervous system balance' },

      { href: '/selfgratitude', icon: '🙏', title: 'Self-Gratitude & Thanking Efforts', subtitle: 'Moments of thanking yourself for effort and being' },
      { href: '/selfpatience', icon: '⏳', title: 'Self-Patience & Compassionate Timing', subtitle: 'Moments of allowing time and space' },
      { href: '/hope-moments', icon: '🌟', title: 'Hope & Possibility', subtitle: 'Moments of forward strength' },
    ],
  },
  {
    id: 'regulation',
    title: 'Regulation & Skills',
    icon: '🌬️',
    description: 'Breathing, mindfulness, and DBT tools',
    tools: [
      { href: '/meditation', icon: '🧘', title: 'Meditation', subtitle: 'Timed sessions' },
      { href: '/breath', icon: '🌬️', title: 'Mindful Breathing', subtitle: 'Practice log' },
      { href: '/pmr', icon: '💪', title: 'Progressive Muscle', subtitle: 'Relaxation' },
      { href: '/bodyscan', icon: '👁️', title: 'Body Scan', subtitle: 'Awareness' },
      { href: '/regulation', icon: '⚖️', title: 'Emotion Regulation', subtitle: 'Skills toolkit' },
      { href: '/distress', icon: '🌊', title: 'Distress Tolerance', subtitle: 'Crisis skills' },
      { href: '/wisemind', icon: '🧠', title: 'Wise Mind', subtitle: 'Integration practice' },
    ],
  },
  {
    id: 'reflection',
    title: 'Reflection Vaults',
    icon: '🪞',
    description: 'Structured personal work',
    tools: [
      { href: '/thoughts', icon: '💭', title: 'Thought Records', subtitle: 'CBT style' },
      { href: '/beliefs', icon: '🔍', title: 'Core Beliefs', subtitle: 'Schema work' },
      { href: '/emotions', icon: '❤️', title: 'Emotions', subtitle: 'Granularity' },
      { href: '/triggers', icon: '⚡', title: 'Triggers', subtitle: 'Patterns' },
      { href: '/values', icon: '🎯', title: 'Values', subtitle: 'Purpose' },
      { href: '/goals', icon: '🏆', title: 'Goals', subtitle: 'Intentions' },
      { href: '/insights', icon: '📊', title: 'Insights', subtitle: 'From check-ins' },
    ],
  },
  {
    id: 'community',
    title: 'Connection',
    icon: '🤝',
    description: 'Anonymous presence',
    tools: [
      { href: '/wall', icon: '✨', title: 'Wall', subtitle: 'Shared words' },
      { href: '/connect', icon: '🤝', title: 'Connect', subtitle: 'Quiet presence' },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    icon: '⚙️',
    description: 'Settings and tokens',
    tools: [
      { href: '/settings', icon: '⚙️', title: 'Settings', subtitle: 'Privacy & account' },
    ],
  },
];

export default function CategorizedTools() {
  const [expanded, setExpanded] = useState<string | null>('core');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
            className={`text-left p-6 rounded-2xl border-2 transition-all ${
              expanded === cat.id
                ? 'border-ryvynn-purple bg-gray-900/70'
                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
            }`}
          >
            <div className="text-4xl mb-3">{cat.icon}</div>
            <h3 className="font-bold text-white text-lg mb-1">{cat.title}</h3>
            <p className="text-xs text-gray-400">{cat.description}</p>
            <p className="text-xs text-gray-500 mt-2">{cat.tools.length} tools</p>
          </button>
        ))}
      </div>

      {expanded && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-white mb-4">
            {CATEGORIES.find((c) => c.id === expanded)?.title}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORIES.find((c) => c.id === expanded)?.tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
              >
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{tool.icon}</div>
                <h3 className="font-bold text-white text-sm mb-1">{tool.title}</h3>
                <p className="text-xs text-gray-500">{tool.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
