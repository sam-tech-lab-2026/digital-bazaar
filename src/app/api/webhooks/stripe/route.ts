import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
    const body = await req.text();
    const sig = req.headers.get('stripe-signature')!;
    let event;

    try {
        event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    const invoice = event.data.object as any;

    if (event.type === 'invoice.created' || event.type === 'invoice.finalized') {
        // Upsert invoice to DB
        await supabase.from('invoices').upsert({
            id: invoice.id,
            customer_email: invoice.customer_email,
            amount_due: invoice.amount_due,
            currency: invoice.currency,
            status: invoice.status,
            due_date: new Date(invoice.due_date * 1000).toISOString(),
            stripe_account_id: event.account, // Connect account ID
        });
    }

    if (event.type === 'invoice.paid' || event.type === 'invoice.voided') {
        // Mark as paid - stop chasing
        await supabase.from('invoices').update({ status: invoice.status }).eq('id', invoice.id);
    }

    return NextResponse.json({ received: true });
}
