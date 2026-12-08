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

// CREATE journal entry — requires verified session; ignores any client-supplied userId
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const encryptedContent = body.encryptedContent;
    // Deliberately ignore body.userId — use only the verified user

    if (!encryptedContent) {
      return NextResponse.json(
        { error: 'encryptedContent required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const { data, error } = await supabase
      .from('journal_entries')
      .insert({
        user_id: user.id,
        encrypted_content: encryptedContent,
      })
      .select()
      .single();

    if (error) throw error;

    // Award token only for the authenticated user
    const { error: tokenError } = await supabase.rpc('award_tokens', {
      user_uuid: user.id,
      amount: 1,
      transaction_type: 'journal_save',
      description: 'Journal entry saved',
    });

    if (tokenError) {
      console.error('Error awarding tokens:', tokenError);
    }

    return NextResponse.json({
      entry: data,
      tokensEarned: 1,
      message: 'Journal entry saved. +1 🔥 token',
    });
  } catch (error) {
    console.error('Journal POST error:', error);
    return NextResponse.json(
      { error: 'Failed to save journal entry' },
      { status: 500 }
    );
  }
}

// READ journal entries — scoped strictly to verified user
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const entryId = searchParams.get('entryId');
    const limit = parseInt(searchParams.get('limit') || '50');
    // Ignore any client-supplied userId

    const supabase = getServiceClient();

    if (entryId) {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('id', entryId)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return NextResponse.json({ entry: data });
    }

    const { data, error } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return NextResponse.json({ entries: data || [] });
  } catch (error) {
    console.error('Journal GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch journal entries' },
      { status: 500 }
    );
  }
}

// UPDATE journal entry
export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { entryId, encryptedContent } = body;
    // Ignore body.userId

    if (!entryId || !encryptedContent) {
      return NextResponse.json(
        { error: 'entryId and encryptedContent required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const { data, error } = await supabase
      .from('journal_entries')
      .update({ encrypted_content: encryptedContent })
      .eq('id', entryId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      entry: data,
      message: 'Journal entry updated',
    });
  } catch (error) {
    console.error('Journal PUT error:', error);
    return NextResponse.json(
      { error: 'Failed to update journal entry' },
      { status: 500 }
    );
  }
}

// DELETE journal entry
export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const entryId = searchParams.get('entryId');
    // Ignore any userId param

    if (!entryId) {
      return NextResponse.json(
        { error: 'entryId required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const { error } = await supabase
      .from('journal_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', user.id);

    if (error) throw error;

    return NextResponse.json({ message: 'Journal entry deleted' });
  } catch (error) {
    console.error('Journal DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to delete journal entry' },
      { status: 500 }
    );
  }
}
