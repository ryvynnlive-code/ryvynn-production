import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth-server';

export async function POST(req: NextRequest) {
  try {
    // Require verified Supabase session. Ignore any client-supplied userId or userEmail.
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { priceId, coupon, mode: requestedMode } = await req.json();

    if (!priceId) {
      return NextResponse.json({ error: 'Price ID is required' }, { status: 400 });
    }

    const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
    if (!STRIPE_SECRET_KEY) {
      console.error('❌ STRIPE_SECRET_KEY not configured');
      return NextResponse.json({ error: 'Payment system not configured. Please contact support.' }, { status: 500 });
    }

    const isTestMode = STRIPE_SECRET_KEY.startsWith('sk_test_');
    console.log(`🔑 Stripe ${isTestMode ? 'TEST' : 'LIVE'} mode`);
    console.log(`💳 Price: ${priceId}`);
    if (coupon) console.log(`🎟️ Coupon: ${coupon}`);

    // Auto-detect checkout mode by querying Stripe price object
    // This prevents the subscription/payment mode mismatch bug
    let checkoutMode = requestedMode;
    if (!checkoutMode) {
      try {
        const priceRes = await fetch(`https://api.stripe.com/v1/prices/${priceId}`, {
          headers: { 'Authorization': `Bearer ${STRIPE_SECRET_KEY}` }
        });
        if (priceRes.ok) {
          const priceData = await priceRes.json();
          checkoutMode = priceData.type === 'recurring' ? 'subscription' : 'payment';
          console.log(`📋 Auto-detected mode: ${checkoutMode} (price type: ${priceData.type})`);
        } else {
          // Fallback: subscription plans have recurring prices
          checkoutMode = 'subscription';
          console.log('⚠️ Could not fetch price, defaulting to subscription');
        }
      } catch {
        checkoutMode = 'subscription';
        console.log('⚠️ Price lookup failed, defaulting to subscription');
      }
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://ryvynn.live';

    const formBody = new URLSearchParams();
    formBody.append('mode', checkoutMode);
    formBody.append('success_url', `${baseUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}`);
    formBody.append('cancel_url', `${baseUrl}/pricing`);
    formBody.append('payment_method_types[]', 'card');
    formBody.append('line_items[0][price]', priceId);
    formBody.append('line_items[0][quantity]', '1');

    // allow_promotion_codes and discounts[] are mutually exclusive in Stripe
    if (!coupon) {
      formBody.append('allow_promotion_codes', 'true');
    }
    if (coupon) {
      formBody.append('discounts[0][coupon]', coupon);
    }

    // Bind exclusively to verified session user
    formBody.append('metadata[supabase_user_id]', user.id);
    if (user.email) {
      formBody.append('customer_email', user.email);
    }

    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Stripe API error:', errorText);

      let userMessage = 'Payment setup failed. ';
      if (errorText.includes('No such price')) {
        userMessage += 'Invalid pricing plan. Please contact support.';
      } else if (errorText.includes('No such coupon')) {
        userMessage += 'Invalid coupon code.';
      } else if (errorText.includes('test mode') || errorText.includes('live mode')) {
        userMessage += 'Configuration mismatch. Please contact support.';
      } else {
        userMessage += 'Please try again or contact support.';
      }

      return NextResponse.json({ error: userMessage, details: errorText }, { status: 500 });
    }

    const session = await response.json();
    console.log('✅ Checkout session created:', session.id);

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      testMode: isTestMode,
    });

  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('❌ Checkout error:', msg);
    return NextResponse.json({ error: 'Internal server error: ' + msg }, { status: 500 });
  }
}
