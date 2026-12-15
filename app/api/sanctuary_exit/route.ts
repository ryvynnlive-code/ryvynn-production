import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireRecordOwner } from '@/lib/record-auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// GET — generate the parting reflection (in-memory only, never stored)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionSummary = searchParams.get('summary') || 'a session';

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  
  // Fallback reflections if no API key
  const fallbacks = [
    "You carried something real into this space today, and you're leaving it behind. The silence you leave is lighter than the one you arrived with.",
    "Whatever you brought here today was heard. The words disappear now, but what they meant to you — that stays.",
    "You spoke your truth in the dark today. That took courage. You walk away a little lighter than you arrived.",
    "This space held what you needed to say. Now it releases it — and you — gently back into the world.",
    "Something shifted here today, even if you can't name it yet. That shift is yours to keep.",
  ];

  if (!ANTHROPIC_API_KEY) {
    const reflection = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    return NextResponse.json({ reflection });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 80,
        messages: [{
          role: 'user',
          content: `The user is ending their RYVYNN session and choosing to delete all data. Generate a 2-sentence "Parting Reflection." Do not give advice. Simply mirror the space they held. Make it feel like a whisper. Keep it under 40 words total. No quotes needed.`
        }],
      }),
    });

    if (!response.ok) throw new Error('AI failed');
    const data = await response.json();
    const reflection = data.content?.[0]?.text || fallbacks[0];
    return NextResponse.json({ reflection });
  } catch {
    const reflection = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    return NextResponse.json({ reflection });
  }
}

// DELETE — the purge ritual
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const owner = await requireRecordOwner(req, body.userId);
    if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status });
    if (!supabaseServiceKey) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const deleted: string[] = [];

    const { error: e1 } = await supabase.from('guardian_conversations').delete().eq('user_id', owner.userId);
    if (!e1) deleted.push('guardian_conversations');

    const { error: e2 } = await supabase.from('journal_entries').delete().eq('user_id', owner.userId);
    if (!e2) deleted.push('journal_entries');

    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', owner.userId)
      .maybeSingle();
    const plus = !subError && (subscription?.status === 'active' || subscription?.status === 'trialing');
    if (!plus) {
      const { error: e3 } = await supabase.from('wall_entries').delete().eq('user_id', owner.userId);
      if (!e3) deleted.push('wall_entries');
    }

    const { error: e4 } = await supabase.from('token_transactions').delete().eq('user_id', owner.userId);
    if (!e4) deleted.push('token_transactions');

    return NextResponse.json({
      success: true,
      purged: deleted,
      message: 'The space has been released. You are free.',
    });
  } catch (error) {
    console.error('Purge error:', error);
    return NextResponse.json({ error: 'Purge failed' }, { status: 500 });
  }
}
