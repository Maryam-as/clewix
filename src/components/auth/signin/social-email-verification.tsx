"use client";

import { type SubmitEvent, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import AuthHeader from "@/components/auth/auth-header";
import ResendVerificationEmail from "@/components/auth/resend-verification-email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailSchema } from "@/lib/validations/auth";

export default function SocialEmailVerification() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const result = emailSchema.shape.email.safeParse(email);

    if (!result.success) {
      setError("Enter a valid email address.");
      setIsSubmitted(false);
      return;
    }

    setEmail(result.data);
    setIsSubmitted(true);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3 text-center">
        <Mail className="mx-auto size-10 text-primary" aria-hidden="true" />

        <AuthHeader
          title="Verify your email"
          subtitle="Your email address must be verified before you can access Clewix."
        />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="verification-email"
            className="text-sm font-medium text-foreground"
          >
            Email address
          </label>

          <Input
            id="verification-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "verification-email-error" : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              setIsSubmitted(false);
              setError("");
            }}
            className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
          />

          {error && (
            <p
              id="verification-email-error"
              role="alert"
              className="text-sm text-danger"
            >
              {error}
            </p>
          )}
        </div>

        <Button type="submit" className="h-11 w-full">
          Continue
        </Button>
      </form>

      {isSubmitted && <ResendVerificationEmail email={email} />}

      <p className="text-center text-sm">
        <Link
          href="/signin"
          className="rounded-lg border border-transparent px-2 py-1 font-medium text-muted-foreground underline-offset-4 transition-colors outline-none hover:text-foreground hover:underline focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
