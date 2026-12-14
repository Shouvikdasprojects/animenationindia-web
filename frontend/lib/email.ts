// lib/email.ts — Edge & Cloudflare Workers compatible email dispatcher (zero Node sockets)

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
  fromName?: string;
  replyTo?: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  fromName = 'Anime Nation India',
  replyTo,
}: SendEmailParams): Promise<{ success: boolean; error?: string }> {
  const plainText = text || stripHtml(html);
  const supportEmail = process.env.SUPPORT_EMAIL || 'animenationindia.support@gmail.com';
  const globalEmail = process.env.GLOBAL_EMAIL || 'animenationindia.global@gmail.com';

  // Strategy 1: Google Apps Script Webhook (HTTPS fetch)
  const gmailWebhookUrl = process.env.GMAIL_WEBHOOK_URL;
  const gmailWebhookSecret = process.env.GMAIL_WEBHOOK_SECRET || '';
  if (gmailWebhookUrl && gmailWebhookUrl.trim().length > 0 && gmailWebhookSecret) {
    try {
      const res = await fetch(gmailWebhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          secret: gmailWebhookSecret,
          to,
          subject,
          html,
          text: plainText,
          fromName,
          replyTo: replyTo || supportEmail,
        }),
        redirect: 'follow',
      });

      if (res.ok) {
        const textRes = await res.text().catch(() => '');
        let data: any = {};
        try {
          data = JSON.parse(textRes);
        } catch {}
        if (data.success !== false) {
          return { success: true };
        }
      }
    } catch (webhookErr: any) {
      console.warn('[Email] Webhook fallback triggered:', webhookErr?.message);
    }
  }

  // Strategy 2: Brevo HTTP API
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (brevoApiKey) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey.trim(),
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: fromName, email: globalEmail },
          to: [{ email: to }],
          replyTo: replyTo ? { email: replyTo } : { email: supportEmail },
          subject,
          htmlContent: html,
          textContent: plainText,
        }),
      });
      if (res.ok) return { success: true };
    } catch (err: any) {
      console.warn('[Email] Brevo API error:', err?.message);
    }
  }

  // Strategy 3: AnimeNationIndia Render Backend SMTP Relay
  const aniBackend = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
  const relaySecret =
    process.env.EMAIL_RELAY_SECRET || process.env.GMAIL_WEBHOOK_SECRET || process.env.ADMIN_PASSCODE || '';
  if (aniBackend && relaySecret && !aniBackend.includes('ani-nexus.onrender.com')) {
    try {
      const res = await fetch(`${aniBackend}/api/email/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-key': relaySecret,
        },
        body: JSON.stringify({
          to,
          subject,
          html,
          text: plainText,
          fromName,
          replyTo: replyTo || supportEmail,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        if (json?.success) return { success: true };
      }
    } catch (err: any) {
      console.warn('[Email] Render SMTP relay error:', err?.message);
    }
  }

  if (process.env.NODE_ENV === 'production') {
    return { success: false, error: 'Email transport unavailable' };
  }

  console.log(`[Email Dev] -> To: ${to} | Subject: ${subject}`);
  return { success: true };
}
