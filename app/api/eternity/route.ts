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
    const encryptedMessage = typeof body.encryptedMessage === 'string' ? body.encryptedMessage : '';
    if (!encryptedMessage) {
      return NextResponse.json({ error: 'encryptedMessage required' }, { status: 400 });
    }
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const { data, error } = await supabase
      .from('eternity_messages')
      .insert({
        user_id: owner.userId,
        encrypted_message: encryptedMessage,
        trigger_condition: body.triggerCondition || 'death',
        recipient_info: body.recipientInfo || null,
        status: 'active',
      })
      .select()
      .single();
    if (error) throw error;

    const { error: tokenError } = await supabase.rpc('award_tokens', {
      user_uuid: owner.userId,
      amount: 5,
      transaction_type: 'eternity_create',
      description: 'Eternity message created',
    });
    if (tokenError) console.error('Error awarding tokens:', tokenError);

    return NextResponse.json({
      message: data,
      tokensEarned: 5,
      message_text: 'Eternity message secured. +5 tokens',
    });
  } catch (error) {
    console.error('Eternity POST error:', error);
    return NextResponse.json({ error: 'Failed to create eternity message' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = await requireRecordOwner(req, searchParams.get('userId'));
    if (!owner.ok) return denied(owner);
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    const messageId = searchParams.get('messageId');

    if (messageId) {
      const { data, error } = await supabase
        .from('eternity_messages')
        .select('*')
        .eq('id', messageId)
        .eq('user_id', owner.userId)
        .single();
      if (error) throw error;
      return NextResponse.json({ message: data });
    }

    const { data, error } = await supabase
      .from('eternity_messages')
      .select('*')
      .eq('user_id', owner.userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ messages: data || [] });
  } catch (error) {
    console.error('Eternity GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch eternity messages' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const owner = await requireRecordOwner(req, body.userId);
    if (!owner.ok) return denied(owner);
    const messageId = typeof body.messageId === 'string' ? body.messageId : '';
    if (!messageId) return NextResponse.json({ error: 'messageId required' }, { status: 400 });
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const updateData: Record<string, string> = {};
    if (typeof body.encryptedMessage === 'string') updateData.encrypted_message = body.encryptedMessage;
    if (typeof body.triggerCondition === 'string') updateData.trigger_condition = body.triggerCondition;
    if (typeof body.recipientInfo === 'string') updateData.recipient_info = body.recipientInfo;
    if (typeof body.status === 'string') updateData.status = body.status;

    const { data, error } = await supabase
      .from('eternity_messages')
      .update(updateData)
      .eq('id', messageId)
      .eq('user_id', owner.userId)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ message: data, message_text: 'Eternity message updated' });
  } catch (error) {
    console.error('Eternity PUT error:', error);
    return NextResponse.json({ error: 'Failed to update eternity message' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = await requireRecordOwner(req, searchParams.get('userId'));
    if (!owner.ok) return denied(owner);
    const messageId = searchParams.get('messageId');
    if (!messageId) return NextResponse.json({ error: 'messageId required' }, { status: 400 });
    const supabase = service();
    if (!supabase) return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });

    const { error } = await supabase
      .from('eternity_messages')
      .update({ status: 'cancelled' })
      .eq('id', messageId)
      .eq('user_id', owner.userId);
    if (error) throw error;
    return NextResponse.json({ message: 'Eternity message cancelled' });
  } catch (error) {
    console.error('Eternity DELETE error:', error);
    return NextResponse.json({ error: 'Failed to cancel eternity message' }, { status: 500 });
  }
}
