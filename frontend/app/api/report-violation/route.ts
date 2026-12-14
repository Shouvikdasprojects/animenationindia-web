import { NextResponse } from 'next/server';

const ipMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, limit = 5, windowMs = 15 * 60 * 1000): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  if (ipMap.size > 200) {
    for (const [k, v] of ipMap.entries()) {
      if (now > v.resetTime) ipMap.delete(k);
    }
  }
  const record = ipMap.get(ip);
  if (!record || now > record.resetTime) {
    ipMap.set(ip, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }
  if (record.count >= limit) {
    return { allowed: false, retryAfter: Math.ceil((record.resetTime - now) / 1000) };
  }
  record.count += 1;
  return { allowed: true };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const rateCheck = checkRateLimit(clientIp, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many reports submitted. Please try again after ${rateCheck.retryAfter} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, violationCategory, targetUser, violationUrl, description } = body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof violationCategory !== 'string' ||
      typeof description !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !violationCategory.trim() ||
      !description.trim()
    ) {
      return NextResponse.json(
        { error: 'Name, email, category, and description are required.' },
        { status: 400 }
      );
    }

    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeCategory = escapeHtml(violationCategory.trim());
    const safeTarget = escapeHtml((targetUser || 'N/A').toString().trim());
    const safeUrl = escapeHtml((violationUrl || 'N/A').toString().trim());
    const safeDesc = escapeHtml(description.trim());

    const subject = `[Violation Report] ${violationCategory.trim()} - ${(targetUser || 'User').toString().trim()}`;
    const message = `Category: ${violationCategory}\nTarget: ${targetUser || 'N/A'}\nLocation: ${violationUrl || 'N/A'}\n\nDetails:\n${description}`;

    const { sendEmail } = await import('@/lib/email');
    const supportDestination = process.env.SUPPORT_EMAIL || 'animenationindia.support@gmail.com';
    const formattedHtml = `
      <div style="font-family: Arial, sans-serif; background-color: #0d0d12; color: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #ef444433;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <h2 style="color: #ef4444; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px;">ANIME NATION INDIA</h2>
          <span style="background: rgba(239,68,68,0.15); color: #ef4444; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: bold;">VIOLATION DESK</span>
        </div>
        <p style="color: #94a3b8; font-size: 14px; margin-bottom: 16px;">A user has submitted an official violation or compliance report:</p>
        <div style="background: #16161e; padding: 16px; border-radius: 8px; border-left: 4px solid #ef4444; margin-bottom: 20px;">
          <p style="margin: 4px 0; font-size: 14px;"><strong style="color: #e2e8f0;">Reporter:</strong> <span style="color: #38bdf8;">${safeName}</span></p>
          <p style="margin: 4px 0; font-size: 14px;"><strong style="color: #e2e8f0;">Reporter Email:</strong> <a href="mailto:${safeEmail}" style="color: #38bdf8; text-decoration: none;">${safeEmail}</a></p>
          <p style="margin: 4px 0; font-size: 14px;"><strong style="color: #e2e8f0;">Category:</strong> <span style="color: #f1f5f9;">${safeCategory}</span></p>
          <p style="margin: 4px 0; font-size: 14px;"><strong style="color: #e2e8f0;">Target User:</strong> <span style="color: #f1f5f9;">${safeTarget}</span></p>
          <p style="margin: 4px 0; font-size: 14px;"><strong style="color: #e2e8f0;">Violation URL:</strong> <span style="color: #38bdf8;">${safeUrl}</span></p>
        </div>
        <div style="background: #1a1a24; padding: 18px; border-radius: 8px; margin-bottom: 20px; line-height: 1.6; color: #f8fafc; font-size: 15px; white-space: pre-wrap;">
${safeDesc}
        </div>
        <div style="border-top: 1px solid #27273a; padding-top: 14px; font-size: 12px; color: #64748b;">
          💡 <em>Tip: Click <strong>"Reply"</strong> to communicate directly with the reporter (${safeEmail}).</em>
        </div>
      </div>
    `;

    const result = await sendEmail({
      to: supportDestination,
      subject,
      html: formattedHtml,
      text: `From: ${name} (${email})\n${message}`,
      fromName: `${name.trim()} via Violation Desk`,
      replyTo: email.trim(),
    });

    if (!result.success) {
      throw new Error(result.error || 'Failed to dispatch violation report.');
    }

    return NextResponse.json({ message: 'Violation report submitted successfully.' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to submit violation report.' },
      { status: 500 }
    );
  }
}
