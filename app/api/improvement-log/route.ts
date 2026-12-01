import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// POST: Create improvement log entry
export async function POST(req: NextRequest) {
  try {
    const { userId, encryptedContent, category, rating } = await req.json();

    if (!userId || !encryptedContent) {
      return NextResponse.json({ error: 'userId and encryptedContent required' }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from('improvement_logs')
      .insert({
        user_id: userId,
        encrypted_content: encryptedContent,
        category: category || 'general',
        rating: rating || null,
      })
      .select()
      .single();

    if (error) throw error;

    // Award token
    await supabase.rpc('award_tokens', {
      user_uuid: userId,
      amount: 2,
      transaction_type: 'improvement_log',
      description: 'Improvement log entry',
    });

    return NextResponse.json({ entry: data, tokensEarned: 2 });
  } catch (error) {
    console.error('Improvement log POST error:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

// GET: List improvement logs
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data, error } = await supabase
      .from('improvement_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return NextResponse.json({ entries: data || [] });
  } catch (error) {
    console.error('Improvement log GET error:', error);
    return NextResponse.json({ error: 'Failed to load' }, { status: 500 });
  }
}

// DELETE: Remove single or all
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const entryId = searchParams.get('entryId');
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    let query = supabase.from('improvement_logs').delete().eq('user_id', userId);
    if (entryId) query = query.eq('id', entryId);

    const { error } = await query;
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
