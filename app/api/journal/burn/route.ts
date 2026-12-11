import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser } from '@/lib/auth-server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseServiceKey) {
  console.error('CRITICAL: SUPABASE_SERVICE_ROLE_KEY not set');
}

function getServiceClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Permanently burn (delete) all journal entries for the authenticated user.
 * Requires verified session. Client must confirm with burn passcode locally
 * before calling; server does not store or verify the passcode.
 * This action is irreversible.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const confirmed = body.confirmed === true;

    if (!confirmed) {
      return NextResponse.json(
        { error: 'Explicit confirmation required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    // Delete all journal entries for this user
    const { error: deleteError, count } = await supabase
      .from('journal_entries')
      .delete({ count: 'exact' })
      .eq('user_id', user.id);

    if (deleteError) throw deleteError;

    // Optionally clear related tokens or other data if needed in future

    return NextResponse.json({
      success: true,
      message: 'All journal entries permanently burned.',
      deletedCount: count ?? 0,
    });
  } catch (error) {
    console.error('Journal burn error:', error);
    return NextResponse.json(
      { error: 'Failed to burn journal entries' },
      { status: 500 }
    );
  }
}
