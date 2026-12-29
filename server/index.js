import crypto from 'node:crypto';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import twilio from 'twilio';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT) || 3001;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const OTP_TTL_MS = 1000 * 60 * 5; // 5 minutes
const OTP_MAX_ATTEMPTS = 5;

// ─── Provider 1: Official Meta WhatsApp Cloud API ───
const metaToken = process.env.META_WHATSAPP_TOKEN?.trim();
const metaPhoneNumberId = process.env.META_WHATSAPP_PHONE_NUMBER_ID?.trim();
const metaApiVersion = process.env.META_WHATSAPP_API_VERSION?.trim() || 'v21.0';
const metaConfigured = Boolean(
  metaToken && metaPhoneNumberId && !metaToken.includes('YOUR_') && !metaPhoneNumberId.includes('YOUR_')
);

// ─── Provider 2: Twilio (SMS, Verify OTP & WhatsApp) ───
const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
const twilioPhone = process.env.TWILIO_PHONE_NUMBER?.trim();
const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();
const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM?.trim();

const hasTwilioAuth = Boolean(accountSid && authToken && !accountSid.includes('xxxx'));
const smsConfigured = Boolean(hasTwilioAuth && twilioPhone && !twilioPhone.includes('XXXX'));
const verifyConfigured = Boolean(hasTwilioAuth && verifyServiceSid && !verifyServiceSid.includes('xxxx'));
const twilioWaConfigured = Boolean(hasTwilioAuth && whatsappFrom);
const whatsappConfigured = Boolean(metaConfigured || twilioWaConfigured);

const client = hasTwilioAuth ? twilio(accountSid, authToken) : null;

// In-memory store for hashed OTPs (5-min expiry)
const otpStore = new Map();

function normalizeDigits10(value) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

function toE164(phone) {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (raw.startsWith('+') && digits.length >= 10) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`; // Default India country code
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  return `+${digits}`;
}

function toWaDigits(phone) {
  return toE164(phone).replace(/\D/g, '');
}

function hashOtp(code, salt) {
  return crypto.createHash('sha256').update(`${salt}:${code}`).digest('hex');
}

function signSessionToken(phone) {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ phone, expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.expiresAt || Date.now() > decoded.expiresAt) return null;
    return decoded;
  } catch {
    return null;
  }
}

// ─── Official Meta WhatsApp Cloud API sender (uses native Node fetch) ───
async function sendMetaWhatsAppMessage({ to, body, templateName, templateParams = [], templateLang = 'en_US' }) {
  const recipient = toWaDigits(to);
  if (!recipient) {
    return { sent: false, channel: 'WhatsApp', provider: 'meta', to, error: 'Invalid phone number' };
  }
  if (!metaConfigured) {
    return {
      sent: false,
      channel: 'WhatsApp',
      provider: 'meta',
      to: `+${recipient}`,
      error: 'META_WHATSAPP_TOKEN / META_WHATSAPP_PHONE_NUMBER_ID not configured',
    };
  }

  const url = `https://graph.facebook.com/${metaApiVersion}/${metaPhoneNumberId}/messages`;
  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLang },
          ...(templateParams.length > 0
            ? {
                components: [
                  {
                    type: 'body',
                    parameters: templateParams.map((text) => ({ type: 'text', text: String(text) })),
                  },
                ],
              }
            : {}),
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: 'text',
        text: {
          preview_url: false,
          body,
        },
      };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${metaToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        sent: false,
        channel: 'WhatsApp',
        provider: 'meta',
        to: `+${recipient}`,
        error: data.error?.message || `Meta Graph API error (${response.status})`,
      };
    }

    return {
      sent: true,
      channel: 'WhatsApp',
      provider: 'meta',
      to: `+${recipient}`,
      sid: data.messages?.[0]?.id || null,
      status: 'sent',
    };
  } catch (err) {
    return {
      sent: false,
      channel: 'WhatsApp',
      provider: 'meta',
      to: `+${recipient}`,
      error: err.message,
    };
  }
}

// ─── Twilio SMS / WhatsApp sender ───
async function sendTwilioMessage({ to, body, useWhatsApp = false }) {
  const toE164Number = toE164(to);
  if (!toE164Number) {
    return { sent: false, channel: useWhatsApp ? 'WhatsApp' : 'SMS', provider: 'twilio', to, error: 'Invalid phone number' };
  }

  if (useWhatsApp) {
    if (!twilioWaConfigured || !client) {
      return {
        sent: false,
        channel: 'WhatsApp',
        provider: 'twilio',
        to: toE164Number,
        error: 'TWILIO_WHATSAPP_FROM not configured',
      };
    }
    try {
      const msg = await client.messages.create({
        from: whatsappFrom.startsWith('whatsapp:') ? whatsappFrom : `whatsapp:${whatsappFrom}`,
        to: `whatsapp:${toE164Number}`,
        body,
      });
      return { sent: true, channel: 'WhatsApp', provider: 'twilio', to: toE164Number, sid: msg.sid, status: msg.status };
    } catch (err) {
      return { sent: false, channel: 'WhatsApp', provider: 'twilio', to: toE164Number, error: err.message };
    }
  }

  if (!smsConfigured || !client) {
    return {
      sent: false,
      channel: 'SMS',
      provider: 'twilio',
      to: toE164Number,
      error: 'Add Meta WhatsApp or Twilio credentials to server/.env to send automated messages.',
    };
  }

  try {
    const msg = await client.messages.create({
      from: twilioPhone,
      to: toE164Number,
      body,
    });
    return { sent: true, channel: 'SMS', provider: 'twilio', to: toE164Number, sid: msg.sid, status: msg.status };
  } catch (err) {
    return { sent: false, channel: 'SMS', provider: 'twilio', to: toE164Number, error: err.message };
  }
}

async function sendBestWhatsApp({ to, body, templateName, templateParams, templateLang }) {
  if (metaConfigured) {
    return sendMetaWhatsAppMessage({ to, body, templateName, templateParams, templateLang });
  }
  return sendTwilioMessage({ to, body, useWhatsApp: true });
}

// ─── Health & Status (no secrets exposed) ───
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    metaWhatsAppConfigured: metaConfigured,
    twilioWhatsAppConfigured: twilioWaConfigured,
    whatsappConfigured,
    smsConfigured,
    verifyConfigured,
    otpReady: verifyConfigured || smsConfigured || whatsappConfigured,
  });
});

// ─── Admin Session Verification ───
app.get('/api/admin/session', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const session = verifySessionToken(token);
  if (!session) {
    return res.status(401).json({ valid: false, error: 'Session expired or invalid.' });
  }
  res.json({ valid: true, expiresAt: session.expiresAt });
});

// ─── Admin: Send Real OTP (Meta WhatsApp, Twilio WhatsApp, Twilio Verify, or Twilio SMS) ───
app.post('/api/admin/send-otp', async (req, res) => {
  const { phone } = req.body || {};
  const allowedPhone = process.env.ADMIN_PHONE || '9951665857';
  const preferWhatsApp = (process.env.OTP_CHANNEL || 'whatsapp').toLowerCase() === 'whatsapp';

  if (normalizeDigits10(phone).length < 10) {
    return res.status(400).json({ ok: false, error: 'Enter a valid 10-digit admin phone number.' });
  }

  if (normalizeDigits10(phone) !== normalizeDigits10(allowedPhone)) {
    return res.status(403).json({
      ok: false,
      error: 'Unauthorized phone number. Only the registered admin number can receive an OTP.',
    });
  }

  const target = toE164(allowedPhone);

  if (!verifyConfigured && !smsConfigured && !whatsappConfigured) {
    return res.status(503).json({
      ok: false,
      error:
        'WhatsApp/SMS API is not configured yet. Add META_WHATSAPP_TOKEN & META_WHATSAPP_PHONE_NUMBER_ID (or Twilio keys) to server/.env and restart the server.',
    });
  }

  try {
    if (verifyConfigured && !preferWhatsApp) {
      const verification = await client.verify.v2
        .services(verifyServiceSid)
        .verifications.create({ to: target, channel: 'sms' });

      return res.json({
        ok: true,
        provider: 'twilio-verify',
        channel: 'SMS',
        status: verification.status,
        message: 'A 6-digit OTP has been sent via SMS to your registered admin phone.',
      });
    }

    const useWhatsApp = whatsappConfigured && (preferWhatsApp || !smsConfigured);
    const code = String(crypto.randomInt(100000, 999999));
    const salt = crypto.randomBytes(16).toString('hex');
    otpStore.set(target, {
      hash: hashOtp(code, salt),
      salt,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    const otpBody = `Your Subbu Men's Parlour Admin OTP is *${code}*. Valid for 5 minutes. Do not share this code with anyone.`;
    const result = useWhatsApp
      ? await sendBestWhatsApp({ to: target, body: otpBody })
      : await sendTwilioMessage({ to: target, body: otpBody, useWhatsApp: false });

    if (!result.sent) {
      otpStore.delete(target);
      return res.status(502).json({
        ok: false,
        error: result.error || `Failed to deliver OTP via ${useWhatsApp ? 'WhatsApp' : 'SMS'}.`,
      });
    }

    return res.json({
      ok: true,
      provider: result.provider,
      channel: result.channel,
      status: result.status,
      message: `A 6-digit OTP has been sent via ${result.channel} to your registered admin phone.`,
    });
  } catch (err) {
    return res.status(502).json({ ok: false, error: err.message || 'Unable to send OTP.' });
  }
});

// ─── Admin: Verify Real OTP ───
app.post('/api/admin/verify-otp', async (req, res) => {
  const { phone, code } = req.body || {};
  const allowedPhone = process.env.ADMIN_PHONE || '9951665857';
  const cleanCode = String(code || '').replace(/\D/g, '');

  if (normalizeDigits10(phone) !== normalizeDigits10(allowedPhone)) {
    return res.status(403).json({ ok: false, error: 'Unauthorized phone number.' });
  }

  if (cleanCode.length < 4 || cleanCode.length > 8) {
    return res.status(400).json({ ok: false, error: 'Please enter the verification code received on your phone.' });
  }

  const target = toE164(allowedPhone);

  try {
    if (verifyConfigured && (process.env.OTP_CHANNEL || '').toLowerCase() !== 'whatsapp') {
      const check = await client.verify.v2
        .services(verifyServiceSid)
        .verificationChecks.create({ to: target, code: cleanCode });

      if (check.status !== 'approved') {
        return res.status(401).json({ ok: false, error: 'Invalid or expired OTP code.' });
      }

      const { token, expiresAt } = signSessionToken(target);
      return res.json({ ok: true, token, expiresAt });
    }

    const record = otpStore.get(target);
    if (!record) {
      return res.status(400).json({ ok: false, error: 'No active OTP found. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
      otpStore.delete(target);
      return res.status(401).json({ ok: false, error: 'OTP expired. Please request a new OTP.' });
    }
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      otpStore.delete(target);
      return res.status(429).json({ ok: false, error: 'Too many invalid attempts. Request a new OTP.' });
    }

    record.attempts += 1;
    const match = hashOtp(cleanCode, record.salt) === record.hash;
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Invalid OTP code. Please try again.' });
    }

    otpStore.delete(target);
    const { token, expiresAt } = signSessionToken(target);
    return res.json({ ok: true, token, expiresAt });
  } catch (err) {
    return res.status(502).json({ ok: false, error: err.message || 'Failed to verify OTP.' });
  }
});

// ─── Booking: Send Real Dual Notifications (Customer + Barber) + wa.me Click-to-Chat URLs ───
app.post('/api/bookings/notify', async (req, res) => {
  const {
    refNum,
    customerName,
    customerPhone,
    barberPhone,
    serviceName,
    date,
    timeSlot,
    price,
    notes,
    brandName = "Subbu Men's Parlour",
  } = req.body || {};

  if (!customerName || !customerPhone || !serviceName || !date || !timeSlot) {
    return res.status(400).json({ ok: false, error: 'Missing required booking notification fields.' });
  }

  const targetBarberPhone = barberPhone || process.env.BARBER_PHONE || process.env.ADMIN_PHONE || '9951665857';
  const bookingTemplate = process.env.META_WHATSAPP_BOOKING_TEMPLATE?.trim();
  const templateLang = process.env.META_WHATSAPP_TEMPLATE_LANG?.trim() || 'en_US';
  const customerBody = `Hi ${customerName}\nyour appointment booked successfully at ${timeSlot} on ${date}\nThank you from ${brandName}`;
  const barberBody = `New Service Booked! Customer ${customerName} (${customerPhone}) booked "${serviceName}" on ${date} at ${timeSlot}. Ref: ${refNum}.${notes ? ` Note: ${notes}` : ''}`;

  const customerWaUrl = `https://wa.me/${toWaDigits(customerPhone)}?text=${encodeURIComponent(customerBody)}`;
  const barberWaUrl = `https://wa.me/${toWaDigits(targetBarberPhone)}?text=${encodeURIComponent(barberBody)}`;

  const runSms = smsConfigured || !whatsappConfigured;
  const [customerSms, barberSms, customerWa, barberWa] = await Promise.all([
    runSms
      ? sendTwilioMessage({ to: customerPhone, body: customerBody, useWhatsApp: false })
      : Promise.resolve(null),
    runSms
      ? sendTwilioMessage({ to: targetBarberPhone, body: barberBody, useWhatsApp: false })
      : Promise.resolve(null),
    whatsappConfigured
      ? sendBestWhatsApp({
          to: customerPhone,
          body: customerBody,
          templateName: bookingTemplate || undefined,
          templateParams: bookingTemplate ? [customerName, timeSlot, date] : [],
          templateLang,
        })
      : Promise.resolve(null),
    whatsappConfigured
      ? sendBestWhatsApp({ to: targetBarberPhone, body: barberBody })
      : Promise.resolve(null),
  ]);

  res.json({
    ok: true,
    configured: smsConfigured || whatsappConfigured,
    customer: {
      sms: customerSms,
      whatsapp: customerWa,
      waLink: customerWaUrl,
      delivered: Boolean(customerSms?.sent || customerWa?.sent),
    },
    barber: {
      sms: barberSms,
      whatsapp: barberWa,
      waLink: barberWaUrl,
      delivered: Boolean(barberSms?.sent || barberWa?.sent),
    },
  });
});

app.listen(PORT, () => {
  console.log(`Subbu Men's Parlour API listening on http://localhost:${PORT}`);
  console.log(
    `WhatsApp -> Meta Cloud API: ${metaConfigured ? 'READY' : 'OFF'} | Twilio WA: ${
      twilioWaConfigured ? 'READY' : 'OFF'
    } | SMS: ${smsConfigured ? 'READY' : 'OFF'} | Verify OTP: ${verifyConfigured ? 'READY' : 'OFF'}`
  );
});
