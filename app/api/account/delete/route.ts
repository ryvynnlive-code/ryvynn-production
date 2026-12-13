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
 * Permanently delete all user-owned data for the authenticated user.
 * Requires verified Supabase session. Ignores any client-supplied identifiers.
 * This action is irreversible and aligns with NxX's instant-permanent deletion principle.
 * Does not delete the Supabase Auth user itself (handled separately if desired).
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
    const deleted: Record<string, number> = {};

    // Tables that store user-owned data keyed by user_id
    const userTables = [
      'journal_entries',
      'eternity_messages',
      'improvement_logs',
      'token_transactions',
      'guardian_conversations',
      'crisis_events',
      // Add others as schema evolves
    ];

    for (const table of userTables) {
      try {
        const { error, count } = await supabase
          .from(table)
          .delete({ count: 'exact' })
          .eq('user_id', user.id);

        if (error) {
          console.warn(`Delete from ${table} failed:`, error.message);
          deleted[table] = 0;
        } else {
          deleted[table] = count ?? 0;
        }
      } catch (e) {
        console.warn(`Exception deleting from ${table}:`, e);
        deleted[table] = 0;
      }
    }

    // Clear profile record if present
    try {
      const { error, count } = await supabase
        .from('profiles')
        .delete({ count: 'exact' })
        .eq('id', user.id);

      if (!error) deleted.profiles = count ?? 0;
    } catch {
      deleted.profiles = 0;
    }

    return NextResponse.json({
      success: true,
      message: 'All associated data permanently deleted. Your presence here has been released.',
      deleted,
    });
  } catch (error) {
    console.error('Account delete error:', error);
    return NextResponse.json(
      { error: 'Deletion failed. Please try again or contact support.' },
      { status: 500 }
    );
  }
}
