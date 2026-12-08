import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser } from '@/lib/auth-server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.error('CRITICAL: SUPABASE_SERVICE_ROLE_KEY env var not set');
}

function getServiceClient() {
  return createClient(supabaseUrl, supabaseServiceKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// CREATE eternity message — verified session only
export async function POST(req: NextRequest) {
  try {
    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    }

    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { encryptedMessage, triggerCondition, recipientInfo } = body;
    // Ignore any client-supplied userId

    if (!encryptedMessage) {
      return NextResponse.json(
        { error: 'encryptedMessage required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const { data, error } = await supabase
      .from('eternity_messages')
      .insert({
        user_id: user.id,
        encrypted_message: encryptedMessage,
        trigger_condition: triggerCondition || 'death',
        recipient_info: recipientInfo || null,
        status: 'active',
      })
      .select()
      .single();

    if (error) throw error;

    const { error: tokenError } = await supabase.rpc('award_tokens', {
      user_uuid: user.id,
      amount: 5,
      transaction_type: 'eternity_create',
      description: 'Eternity message created',
    });

    if (tokenError) {
      console.error('Error awarding tokens:', tokenError);
    }

    return NextResponse.json({
      message: data,
      tokensEarned: 5,
      message_text: 'Eternity message secured. +5 🔥 tokens',
    });
  } catch (error) {
    console.error('Eternity POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create eternity message' },
      { status: 500 }
    );
  }
}

// READ eternity messages — scoped to verified user
export async function GET(req: NextRequest) {
  try {
    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    }

    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const messageId = searchParams.get('messageId');
    // Ignore client userId

    const supabase = getServiceClient();

    if (messageId) {
      const { data, error } = await supabase
        .from('eternity_messages')
        .select('*')
        .eq('id', messageId)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return NextResponse.json({ message: data });
    }

    const { data, error } = await supabase
      .from('eternity_messages')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ messages: data || [] });
  } catch (error) {
    console.error('Eternity GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch eternity messages' },
      { status: 500 }
    );
  }
}

// UPDATE eternity message
export async function PUT(req: NextRequest) {
  try {
    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    }

    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { messageId, encryptedMessage, triggerCondition, recipientInfo, status } = body;
    // Ignore body.userId

    if (!messageId) {
      return NextResponse.json(
        { error: 'messageId required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const updateData: Record<string, unknown> = {};
    if (encryptedMessage) updateData.encrypted_message = encryptedMessage;
    if (triggerCondition) updateData.trigger_condition = triggerCondition;
    if (recipientInfo) updateData.recipient_info = recipientInfo;
    if (status) updateData.status = status;

    const { data, error } = await supabase
      .from('eternity_messages')
      .update(updateData)
      .eq('id', messageId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: data,
      message_text: 'Eternity message updated',
    });
  } catch (error) {
    console.error('Eternity PUT error:', error);
    return NextResponse.json(
      { error: 'Failed to update eternity message' },
      { status: 500 }
    );
  }
}

// DELETE (cancel) eternity message
export async function DELETE(req: NextRequest) {
  try {
    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Service configuration error' }, { status: 503 });
    }

    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const messageId = searchParams.get('messageId');
    // Ignore userId param

    if (!messageId) {
      return NextResponse.json(
        { error: 'messageId required' },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    const { error } = await supabase
      .from('eternity_messages')
      .update({ status: 'cancelled' })
      .eq('id', messageId)
      .eq('user_id', user.id);

    if (error) throw error;

    return NextResponse.json({ message: 'Eternity message cancelled' });
  } catch (error) {
    console.error('Eternity DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to cancel eternity message' },
      { status: 500 }
    );
  }
}
