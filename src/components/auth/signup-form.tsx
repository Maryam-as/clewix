"use client";

import Link from "next/link";
import { type SubmitEvent } from "react";

import { signupEmailSchema } from "@/lib/validations/auth";
import ClewixLogo from "../brand/clewix-logo";
import { Button } from "@/components/ui/button";
import { GoogleIcon, MicrosoftIcon, GitHubIcon } from "./provider-icons";
import { Input } from "@/components/ui/input";

export default function SignupForm() {
  function submitHandler(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const fd = new FormData(event.currentTarget);
    const data = Object.fromEntries(fd);

    const result = signupEmailSchema.safeParse(data);

    if (!result.success) {
      return;
    }

    console.log(result.data.email);
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <form
        aria-labelledby="signup-heading"
        onSubmit={submitHandler}
        className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm"
      >
        <header>
          <div className="mb-5 flex justify-center">
            <div className="flex items-center">
              <ClewixLogo className="size-8 text-primary" />
              <span className="text-xl font-semibold tracking-tight text-foreground">
                Clewix
              </span>
            </div>
          </div>
          <h1
            id="signup-heading"
            className="text-2xl font-semibold tracking-tight text-foreground text-center"
          >
            Create your account
          </h1>
          <p className="mt-2 text-sm font-medium text-foreground text-center">
            Start managing projects with your team
          </p>
        </header>

        <section
          aria-label="Social sign up options"
          className="mt-6 flex flex-col gap-2"
        >
          <Button
            type="button"
            variant="outline"
            className="w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
          >
            <GoogleIcon className="size-4" />
            Continue with Google
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
          >
            <MicrosoftIcon className="size-4" />
            Continue with Microsoft
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
          >
            <GitHubIcon className="size-4" />
            Continue with GitHub
          </Button>
        </section>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-muted">or</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <section aria-label="Email sign up">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-foreground"
            >
              Work email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
            />
          </div>

          <Button type="submit" className="mt-4 w-full">
            Continue
          </Button>
        </section>
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/signin" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
