import { Resend } from 'resend';

export const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendChaserEmail(to: string, template: 'polite' | 'firm' | 'final', data: any) {
    let subject = "";
    let html = "";

    if (template === 'polite') {
        subject = `Friendly reminder: Invoice #${data.number}`;
        html = `<p>Hi ${data.name},</p><p>Just a quick nudge that invoice #${data.number} for ${data.amount} was due on ${data.dueDate}.</p><p><a href="${data.url}">Pay Here</a></p>`;
    } else if (template === 'firm') {
        subject = `Overdue: Invoice #${data.number}`;
        html = `<p>Hi ${data.name},</p><p>Your invoice is now ${data.daysLate} days overdue. Please remit payment immediately.</p><p><a href="${data.url}">Pay Here</a></p>`;
    }

    try {
        await resend.emails.send({
            from: 'PoliteBot <chaser@politebot.io>',
            to: [to],
            subject: subject,
            html: html
        });
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
