import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireRecordOwner } from '@/lib/record-auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function service() {
  if (!supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function denied(result: { ok: false; status: number; error: string }) {
  return NextResponse.json({ error: result.error }, { status: result.status });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const owner = await requireRecordOwner(req, body.userId);
    if (!owner.ok) return denied(owner);
    const encryptedContent = typeof body.encryptedContent === 'string' ? body.encryptedContent : '';
    if (!encryptedContent) {
      return NextResponse.json({ error: 'encryptedContent required' }, { status: 400 });
    }
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const { data, error } = await supabase
      .from('journal_entries')
      .insert({ user_id: owner.userId, encrypted_content: encryptedContent })
      .select()
      .single();
    if (error) throw error;

    const { error: tokenError } = await supabase.rpc('award_tokens', {
      user_uuid: owner.userId,
      amount: 1,
      transaction_type: 'journal_save',
      description: 'Journal entry saved',
    });
    if (tokenError) console.error('Error awarding tokens:', tokenError);

    return NextResponse.json({
      entry: data,
      tokensEarned: 1,
      message: 'Journal entry saved. +1 token',
    });
  } catch (error) {
    console.error('Journal POST error:', error);
    return NextResponse.json({ error: 'Failed to save journal entry' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = await requireRecordOwner(req, searchParams.get('userId'));
    if (!owner.ok) return denied(owner);
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    const entryId = searchParams.get('entryId');
    const rawLimit = Number(searchParams.get('limit') || '50');
    const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(1, Math.floor(rawLimit))) : 50;

    if (entryId) {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('id', entryId)
        .eq('user_id', owner.userId)
        .single();
      if (error) throw error;
      return NextResponse.json({ entry: data });
    }

    const { data, error } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', owner.userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return NextResponse.json({ entries: data || [] });
  } catch (error) {
    console.error('Journal GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch journal entries' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const owner = await requireRecordOwner(req, body.userId);
    if (!owner.ok) return denied(owner);
    const entryId = typeof body.entryId === 'string' ? body.entryId : '';
    const encryptedContent = typeof body.encryptedContent === 'string' ? body.encryptedContent : '';
    if (!entryId || !encryptedContent) {
      return NextResponse.json({ error: 'entryId and encryptedContent required' }, { status: 400 });
    }
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const { data, error } = await supabase
      .from('journal_entries')
      .update({ encrypted_content: encryptedContent })
      .eq('id', entryId)
      .eq('user_id', owner.userId)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ entry: data, message: 'Journal entry updated' });
  } catch (error) {
    console.error('Journal PUT error:', error);
    return NextResponse.json({ error: 'Failed to update journal entry' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = await requireRecordOwner(req, searchParams.get('userId'));
    if (!owner.ok) return denied(owner);
    const entryId = searchParams.get('entryId');
    if (!entryId) return NextResponse.json({ error: 'entryId required' }, { status: 400 });
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const { error } = await supabase
      .from('journal_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', owner.userId);
    if (error) throw error;
    return NextResponse.json({ message: 'Journal entry deleted' });
  } catch (error) {
    console.error('Journal DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete journal entry' }, { status: 500 });
  }
}
