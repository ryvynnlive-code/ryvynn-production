import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser } from '@/lib/auth-server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iofkxyljwemnnbwzcrke.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getServiceClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

const MAX_MESSAGE_LENGTH = 180;
const EXPIRY_MINUTES = 45;

// POST ephemeral presence message — requires verified session; stores no user identity
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const message = (body.message || '').toString().trim();

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message required (max ${MAX_MESSAGE_LENGTH} characters)` },
        { status: 400 }
      );
    }

    // Simple content safety: reject obvious crisis or PII-like patterns (extend as needed)
    const lower = message.toLowerCase();
    if (lower.includes('kill myself') || lower.includes('suicide') || /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(message)) {
      return NextResponse.json({ error: 'Message blocked for safety' }, { status: 400 });
    }

    const supabase = getServiceClient();
    const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('connect_messages')
      .insert({
        message,
        expires_at: expiresAt,
        // No user_id stored — ephemeral and anonymous by design
      })
      .select('id, message, created_at, expires_at')
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: data,
      note: 'Your presence is shared anonymously and will expire automatically.',
    });
  } catch (error) {
    console.error('Connect POST error:', error);
    return NextResponse.json({ error: 'Failed to share presence' }, { status: 500 });
  }
}

// GET recent ephemeral messages (public, auto-filtered by expiry)
export async function GET(req: NextRequest) {
  try {
    const supabase = getServiceClient();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('connect_messages')
      .select('id, message, created_at, expires_at')
      .gt('expires_at', now)
      .order('created_at', { ascending: false })
      .limit(40);

    if (error) throw error;

    return NextResponse.json({
      messages: data || [],
      note: 'All messages are ephemeral, anonymous, and automatically expire.',
    });
  } catch (error) {
    console.error('Connect GET error:', error);
    return NextResponse.json({ error: 'Failed to load community space' }, { status: 500 });
  }
}
