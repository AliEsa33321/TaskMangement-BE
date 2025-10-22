import { sendMail } from "./mailer";

function otpText(app: string, code: string) {
  return `Your ${app} verification code is: ${code}\nIt expires in 10 minutes. If you didn't request this, ignore this email.`;
}

function otpHtml(app: string, code: string, supportEmail?: string) {
  return `
  <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
    <h2 style="margin:0 0 12px">${app} – Verify your login</h2>
    <p style="margin:0 0 16px">Use the code below to finish signing in. It expires in 10 minutes.</p>
    <div style="font-size:28px;letter-spacing:6px;font-weight:700;border:1px solid #e5e7eb;border-radius:12px;padding:16px;text-align:center;margin:16px 0">
      ${code}
    </div>
    <p style="color:#6b7280;font-size:14px;margin:0 0 12px">If you didn’t request this, you can safely ignore this email.</p>
    ${
      supportEmail
        ? `<p style="color:#6b7280;font-size:12px;margin:0">Need help? ${supportEmail}</p>`
        : ""
    }
  </div>`;
}

export async function sendOtpEmail(to: string, code: string) {
  const app = process.env.APP_NAME || "Your App";
  const support = process.env.APP_SUPPORT;
  await sendMail({
    to,
    subject: `${app} verification code`,
    text: otpText(app, code),
    html: otpHtml(app, code, support),
  });
}
