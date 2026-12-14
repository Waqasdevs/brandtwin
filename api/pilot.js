export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const productUrl = String(body.product_url || '').trim();
    const notes = String(body.notes || '(none)').trim();
    const page = String(body.page || '').trim();

    if (!name || !email || !productUrl) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const subject = `New Klyvr Pilot Inquiry — ${name}`;

    // 1. Primary: Resend (if RESEND_API_KEY is configured in Vercel Environment Variables)
    if (process.env.RESEND_API_KEY) {
      const fromAddress = process.env.RESEND_FROM || 'Klyvr Pilot <noreply@klyvr.art>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: ['waqas@klyvr.art'],
          reply_to: email,
          subject,
          text: [
            `Name: ${name}`,
            `Work Email: ${email}`,
            `Product URL: ${productUrl}`,
            `Notes: ${notes}`,
            page ? `Submitted from: ${page}` : '',
          ].filter(Boolean).join('\n'),
        }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error('Resend error:', errText);
        return res.status(502).json({ error: 'Email delivery failed' });
      }

      // Send instant confirmation auto-reply to the founder (non-blocking if it fails)
      const firstName = name.split(/\s+/)[0] || 'there';
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          reply_to: 'waqas@klyvr.art',
          subject: 'We received your Klyvr pilot inquiry',
          text: [
            `Hi ${firstName},`,
            '',
            `Thanks for sending over ${productUrl}.`,
            '',
            'We’re reviewing your product page and packaging now, and we’ll reply within 24 hours with next steps, the files we’d need, and an estimated timeline.',
            '',
            'Prefer to talk first? Book a 30-minute call directly here:',
            'https://calendly.com/newstart6004/30min',
            '',
            'Best,',
            'Waqas — Klyvr',
            'https://www.klyvr.art',
          ].join('\n'),
        }),
      }).catch((e) => console.warn('Auto-reply warning:', e));

      return res.status(200).json({ ok: true, provider: 'resend' });
    }

    // 2. Fallback: Server-side proxy to FormSubmit (avoids client-side QUIC/ISP blocks)
    const fsRes = await fetch('https://formsubmit.co/ajax/waqas@klyvr.art', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://www.klyvr.art',
        'Referer': 'https://www.klyvr.art/',
      },
      body: JSON.stringify({
        name,
        email,
        _replyto: email,
        product_url: productUrl,
        notes,
        page,
        _subject: subject,
        _template: 'table',
      }),
    });

    if (!fsRes.ok) {
      const errText = await fsRes.text();
      console.error('FormSubmit error:', errText);
      return res.status(502).json({ error: 'Email delivery failed' });
    }

    const data = await fsRes.json().catch(() => ({}));
    return res.status(200).json({ ok: true, provider: 'formsubmit', data });
  } catch (err) {
    console.error('Pilot API error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
