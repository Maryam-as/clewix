"use client";

import { useState } from "react";

import AuthShell from "../auth-shell";
import AuthBrand from "../auth-brand";
import AuthHeader from "../auth-header";
import AuthProviderButtons from "../auth-provider-buttons";
import AuthDivider from "../auth-divider";
import SignupFlow from "./signup-flow";
import AuthFooter from "../auth-footer";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

export default function SignupForm() {
  const [emailSignupStarted, setEmailSignupStarted] = useState(false);

  function handleChooseAnotherMethod() {
    setEmailSignupStarted(false);
  }

  return (
    <AuthShell>
      <AuthBrand />

      {!emailSignupStarted ? (
        <>
          <AuthHeader
            title="Create your account"
            subtitle="Start managing projects with your team"
          />
          <AuthProviderButtons />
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

      <AuthFooter
        prompt="Already have an account?"
        linkText="Sign in"
        href="/signin"
      />
    </AuthShell>
  );
}
