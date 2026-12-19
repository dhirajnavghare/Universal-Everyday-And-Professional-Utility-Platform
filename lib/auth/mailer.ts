import nodemailer from "nodemailer";
import { SITE_CONFIG } from "@/lib/constants/site";

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export function getSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || "465");
  const validPort = Number.isInteger(port) && port > 0 && port <= 65535 ? port : 465;
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure =
    secureEnv === "true" ? true : secureEnv === "false" ? false : validPort === 465;
  const from = process.env.SMTP_FROM?.trim() || `${SITE_CONFIG.name} <${user}>`;

  return { host, port: validPort, secure, user, pass, from };
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Used strictly for password reset emails via Hostinger SMTP.
 * No verification, marketing, or welcome emails are sent by this app.
 */
export async function sendPasswordResetEmail(toEmail: string, resetUrl: string): Promise<void> {
  const cfg = getSmtpConfig();
  if (!cfg) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const safeUrl = escapeHtml(resetUrl);
  const safeName = escapeHtml(SITE_CONFIG.name);

  await transporter.sendMail({
    from: cfg.from,
    to: toEmail,
    subject: `Reset your ${SITE_CONFIG.name} password`,
    text: [
      `A password reset was requested for your ${SITE_CONFIG.name} account.`,
      "",
      "Open the link below within 30 minutes to choose a new password:",
      resetUrl,
      "",
      "If you did not request this, you can safely ignore this email — your password will stay unchanged.",
    ].join("\n"),
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:0 auto;color:#0f172a;line-height:1.5;">
        <h2 style="margin-bottom:12px;">Reset your password</h2>
        <p>A password reset was requested for your <strong>${safeName}</strong> account.</p>
        <p style="margin:20px 0;">
          <a href="${safeUrl}" style="display:inline-block;background:#0f4c81;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
            Set a new password
          </a>
        </p>
        <p style="font-size:13px;color:#475569;">This single-use link expires in 30 minutes. If the button does not work, copy and paste this URL into your browser:</p>
        <p style="font-size:12px;word-break:break-all;color:#334155;">${safeUrl}</p>
        <p style="font-size:12px;color:#64748b;margin-top:20px;">If you did not request a password reset, you can safely ignore this message.</p>
      </div>
    `,
  });
}
