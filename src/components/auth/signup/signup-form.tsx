"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

import AuthShell from "../auth-shell";
import AuthBrand from "../auth-brand";
import AuthHeader from "../auth-header";
import AuthProviderButtons from "../auth-provider-buttons";
import AuthDivider from "../auth-divider";
import AuthFooter from "../auth-footer";
import SocialEmailVerification from "../signin/social-email-verification";

import SignupFlow from "./signup-flow";

import { Button } from "@/components/ui/button";

type SignupFormProps = {
  socialError: string | null;
};

export default function SignupForm({ socialError }: SignupFormProps) {
  const [emailSignupStarted, setEmailSignupStarted] = useState(false);

  const requiresEmailVerification = socialError === "email_not_verified";

  function handleChooseAnotherMethod() {
    setEmailSignupStarted(false);
  }

  return (
    <AuthShell>
      <AuthBrand />

      {requiresEmailVerification ? (
        <SocialEmailVerification />
      ) : !emailSignupStarted ? (
        <>
          <AuthHeader
            title="Create your account"
            subtitle="Start managing projects with your team"
          />

          <AuthProviderButtons socialError={socialError} />

          <AuthDivider />

          <Button
            type="button"
            className="h-11 w-full"
            onClick={() => setEmailSignupStarted(true)}
          >
            <Mail />
            Continue with email
          </Button>
        </>
      ) : (
        <section aria-label="Email sign up">
          <SignupFlow onChooseAnotherMethod={handleChooseAnotherMethod} />
        </section>
      )}

      {!requiresEmailVerification && (
        <AuthFooter
          prompt="Already have an account?"
          linkText="Sign in"
          href="/signin"
        />
      )}
    </AuthShell>
  );
}
