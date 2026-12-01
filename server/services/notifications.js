const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function sendEmail({ to, subject, title, lines }) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !to) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [to],
        subject,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#202431"><h2>${escapeHtml(title)}</h2>${lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}<p style="color:#777">RentEase</p></div>`,
      }),
    });
    if (!response.ok) console.error('Email provider rejected notification:', await response.text());
  } catch (error) {
    console.error('Could not send email notification:', error.message);
  }
}

export const notifyBooking = async (booking, subject, title, lines) => {
  const recipients = [...new Set([booking.renter?.email, booking.owner?.email].filter(Boolean))];
  await Promise.all(recipients.map(to => sendEmail({ to, subject, title, lines })));
};
