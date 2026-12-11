"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { emailSchema } from "@/lib/validations/auth";

type ResendVerificationEmailProps = {
  email: string;
  disabled?: boolean;
};

export default function ResendVerificationEmail({
  email,
  disabled = false,
}: ResendVerificationEmailProps) {
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleResend() {
    setMessage("");

    const result = emailSchema.shape.email.safeParse(email);

    if (!result.success) {
      setMessage("Please enter a valid email address.");
      return;
    }

    setIsResending(true);

    try {
      const { error } = await authClient.sendVerificationEmail({
        email: result.data,
        callbackURL: "/home",
      });

      if (error) {
        setMessage(
          "We couldn't request a verification email. Please try again later.",
        );
        return;
      }

      setMessage(
        "Your verification email request was submitted. Check your inbox and spam folder.",
      );
    } catch {
      setMessage(
        "We couldn't request a verification email. Please try again later.",
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="mt-3">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isResending}
        onClick={handleResend}
        className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
      >
        {isResending ? "Sending..." : "Resend verification email"}
      </Button>

      {message && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
