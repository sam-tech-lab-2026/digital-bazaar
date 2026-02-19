import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { sendChaserEmail } from '@/lib/email';

export async function GET(req: Request) {
    // 1. Get Authentication (Cron Secret)
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response('Unauthorized', { status: 401 });
    }

    // 2. Query Overdue Invoices
    const now = new Date();
    const { data: invoices, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('status', 'open')
        .lt('due_date', now.toISOString());

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!invoices || invoices.length === 0) return NextResponse.json({ message: "No overdue invoices found." });

    let sentCount = 0;

    // 3. Loop and Chase
    for (const invoice of invoices) {
        // Simple logic: If 3 days late, send Polite. If 7 days late, send Firm.
        // In real app, check 'logs' to see if already sent.

        const dueDate = new Date(invoice.due_date);
        const daysLate = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 3600 * 24));

        if (daysLate === 3) {
            await sendChaserEmail(invoice.customer_email, 'polite', { ...invoice, daysLate });
            sentCount++;
        } else if (daysLate === 7) {
            await sendChaserEmail(invoice.customer_email, 'firm', { ...invoice, daysLate });
            sentCount++;
        }
    }

    return NextResponse.json({ success: true, chased: sentCount });
}
