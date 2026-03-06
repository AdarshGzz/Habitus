import nodemailer from "nodemailer";

const APP_NAME = "Habitus";
const FROM_EMAIL = process.env.FROM_EMAIL || process.env.SMTP_USER || "no-reply@habitus.app";

function createTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, // true for port 465 (SSL), false for 587 (STARTTLS)
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

export async function sendOTP(to: string, code: string): Promise<void> {
  const transporter = createTransport();

  if (!transporter) {
    console.log(`\n📧 ===== OTP EMAIL (DEV MODE — no SMTP config) =====`);
    console.log(`   To:   ${to}`);
    console.log(`   Code: ${code}`);
    console.log(`===================================================\n`);
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to,
      subject: `Your ${APP_NAME} sign-in code: ${code}`,
      html: `
        <div style="font-family:'DM Sans',sans-serif;max-width:480px;margin:0 auto;background:#0c0d16;color:#e2e8f0;padding:40px;border-radius:16px;border:1px solid #1e1e32;">
          <h1 style="font-size:28px;font-weight:700;margin-bottom:8px;color:#fff;">${APP_NAME} 🌟</h1>
          <p style="color:#94a3b8;margin-bottom:32px;">Your one-time sign-in code</p>
          <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:1px solid #2a2a4a;border-radius:12px;padding:32px;text-align:center;margin-bottom:32px;">
            <p style="font-size:14px;color:#94a3b8;margin-bottom:12px;text-transform:uppercase;letter-spacing:2px;">Your code</p>
            <p style="font-size:48px;font-weight:700;letter-spacing:12px;color:#a78bfa;margin:0;">${code}</p>
          </div>
          <p style="color:#64748b;font-size:13px;line-height:1.6;">
            Expires in <strong style="color:#94a3b8">5 minutes</strong>. If you didn't request this, ignore this email.
          </p>
        </div>
      `,
    });

    console.log(`✅ OTP email sent via Nodemailer to ${to} (messageId: ${info.messageId})`);
  } catch (err) {
    console.error(`❌ Nodemailer error:`, err);
    console.log(`\n📧 ===== OTP (FALLBACK — smtp delivery failed) =====`);
    console.log(`   To:   ${to}`);
    console.log(`   Code: ${code}`);
    console.log(`===================================================\n`);
  }
}
