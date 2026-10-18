import { Resend } from "resend";

export async function sendVerificationEmail(email: string, url: string) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from: "Clewix <onboarding@resend.dev>",
    to: email,
    subject: "Verify your Clewix email address",
    html: `
      <div>
        <h1>Verify your email address</h1>
        <p>Thanks for signing up for Clewix.</p>
        <p>Please verify your email address by clicking the link below:</p>
        <p><a href="${url}">Verify my email</a></p>
        <p>If you didn't create a Clewix account, you can ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error("Failed to send verification email");
  }
}
