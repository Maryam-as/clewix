import "server-only";

import { Resend } from "resend";

// Escape HTML special characters so the URL can be safely embedded in an href attribute.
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

export async function sendVerificationEmail(email: string, url: string) {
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

  const safeUrl = escapeHtmlAttribute(url);

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject: "Verify your Clewix email address",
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

  if (error) {
    throw new Error("Failed to send verification email");
  }
}
