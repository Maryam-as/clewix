import "server-only";

import { Resend } from "resend";

function escapeHtmlAttribute(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

async function sendEmail({
  email,
  subject,
  html,
  errorMessage,
}: {
  email: string;
  subject: string;
  html: string;
  errorMessage: string;
}) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim();

  const from =
    configuredFrom ||
    (process.env.NODE_ENV === "production"
      ? undefined
      : "Clewix <onboarding@resend.dev>");

  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is required in production");
  }

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject,
    html,
  });

  if (error) {
    throw new Error(errorMessage);
  }
}

export async function sendVerificationEmail(email: string, url: string) {
  const safeUrl = escapeHtmlAttribute(url);

  await sendEmail({
    email,
    subject: "Verify your Clewix email address",
    errorMessage: "Failed to send verification email",
    html: `
      <div>
        <h1>Verify your email address</h1>
        <p>Thanks for signing up for Clewix.</p>
        <p>Please verify your email address by clicking the link below:</p>
        <p><a href="${safeUrl}">Verify my email</a></p>
        <p>If you didn't create a Clewix account, you can ignore this email.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(email: string, url: string) {
  const safeUrl = escapeHtmlAttribute(url);

  await sendEmail({
    email,
    subject: "Reset your Clewix password",
    errorMessage: "Failed to send password reset email",
    html: `
      <div>
        <h1>Reset your password</h1>
        <p>We received a request to reset your Clewix account password.</p>
        <p>Click the link below to choose a new password:</p>
        <p><a href="${safeUrl}">Reset my password</a></p>
        <p>If you didn't request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });
}
