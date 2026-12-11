import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser, isPlusUser } from '@/lib/auth-server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseServiceKey) {
  console.error('CRITICAL: SUPABASE_SERVICE_ROLE_KEY not set');
}

// The reflection is random per request; never serve a cached copy.
export const dynamic = 'force-dynamic';

function getServiceClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// GET — generate the parting reflection (in-memory only, never stored)
// Takes no input: nothing from the request reaches the AI prompt.
export async function GET() {
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  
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
          content: `The user is ending their NxX session and choosing to delete all data. Generate a 2-sentence "Parting Reflection." Do not give advice. Simply mirror the space they held. Make it feel like a whisper. Keep it under 40 words total. No quotes needed.`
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

// DELETE — the purge ritual. Requires verified session. Ignores client userId and isPlusUser flag.
export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Derive Plus status server-side — never trust client flag
    const plus = await isPlusUser(user.id);

    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    }

    const supabase = getServiceClient();

    // Free users also lose wall entries; Plus users keep them.
    const tables = ['guardian_conversations', 'journal_entries', ...(plus ? [] : ['wall_entries']), 'token_transactions'];

    const deleted: string[] = [];
    const failed: string[] = [];

    for (const table of tables) {
      const { error } = await supabase.from(table).delete().eq('user_id', user.id);
      if (!error) {
        deleted.push(table);
      } else if (error.code === '42P01' || error.code === 'PGRST205') {
        // Table does not exist (e.g. guardian chats are now ephemeral): nothing stored, nothing to erase.
        deleted.push(table);
      } else {
        console.error(`Purge failed for ${table}:`, error.code);
        failed.push(table);
      }
    }

    // Never report success unless every delete succeeded.
    if (failed.length > 0) {
      return NextResponse.json(
        { success: false, purged: deleted, failed, error: 'Purge incomplete' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      purged: deleted,
      message: 'The space has been released. You are free.'
    });
  } catch (error) {
    console.error('Purge error:', error);
    return NextResponse.json({ error: 'Purge failed' }, { status: 500 });
  }
}
