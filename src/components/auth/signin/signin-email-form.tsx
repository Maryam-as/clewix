"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { authClient } from "@/lib/auth-client";
import { signinCredentialsSchema } from "@/lib/validations/auth";
import { Input } from "@/components/ui/input";
import PasswordInput from "../password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";

type SigninFormInput = z.input<typeof signinCredentialsSchema>;
type SigninFormValues = z.output<typeof signinCredentialsSchema>;

export default function SigninEmailForm() {
  const router = useRouter();

  const [canResendVerification, setCanResendVerification] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const form = useForm<SigninFormInput, unknown, SigninFormValues>({
    resolver: zodResolver(signinCredentialsSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  async function onSubmit(credentials: SigninFormValues) {
    try {
      const { error } = await authClient.signIn.email({
        email: credentials.email,
        password: credentials.password,
        rememberMe: credentials.rememberMe,
        callbackURL: "/home",
      });

      if (error) {
        if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
          form.setError("root", {
            message:
              "We couldn't sign you in with those details. Please check your email and password and try again.",
          });
        } else if (error.code === "EMAIL_NOT_VERIFIED") {
          setCanResendVerification(true);
          setResendMessage("");
          form.setError("root", {
            message: "Please verify your email address before signing in.",
          });
        } else {
          form.setError("root", {
            message:
              "Something went wrong while signing you in. Please try again in a moment.",
          });
        }

        return;
      }

      router.replace("/home");
    } catch {
      form.setError("root", {
        message:
          "Something went wrong while signing you in. Please try again in a moment.",
      });
    }
  }

  async function resendVerificationEmail() {
    form.clearErrors("root");
    setResendMessage("");

    const email = form.getValues("email").trim().toLowerCase();

    if (!signinCredentialsSchema.shape.email.safeParse(email).success) {
      form.setError("email", {
        message: "Please enter a valid email address.",
      });
      return;
    }

    setIsResendingVerification(true);

    try {
      const { error } = await authClient.sendVerificationEmail({
        email,
        callbackURL: "/home",
      });

      if (error) {
        setResendMessage(
          "We couldn't request a verification email. Please try again later.",
        );
        return;
      }

      setResendMessage(
        "Your verification email request was submitted. Check your inbox and spam folder.",
      );
    } catch {
      setResendMessage(
        "We couldn't request a verification email. Please try again later.",
      );
    } finally {
      setIsResendingVerification(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Work email</FieldLabel>
              <Input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("email");
                  form.clearErrors("root");
                  setCanResendVerification(false);
                  setResendMessage("");
                }}
                type="email"
                id="email"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "email-error" : undefined
                }
                autoComplete="email"
                placeholder="you@company.com"
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              {fieldState.invalid && (
                <FieldError id="email-error" errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center justify-between gap-4">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Link
                  href="/forgot-password"
                  className="shrink-0 whitespace-nowrap px-2 py-1 text-sm text-muted-foreground rounded-lg border border-transparent underline-offset-4 transition-all outline-none hover:underline hover:text-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                >
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("root");
                  setCanResendVerification(false);
                  setResendMessage("");
                }}
                id="password"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "password-error" : undefined
                }
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              {fieldState.invalid && (
                <FieldError id="password-error" errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="mt-4 min-w-0">
        <Controller
          name="rememberMe"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id="rememberMe"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  form.clearErrors("root");
                }}
              />
              <FieldLabel htmlFor="rememberMe">Remember me</FieldLabel>
            </Field>
          )}
        />
      </div>

      {form.formState.errors.root && (
        <div className="mt-4">
          <FieldError errors={[form.formState.errors.root]} />
        </div>
      )}

      {canResendVerification && (
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            disabled={isResendingVerification || form.formState.isSubmitting}
            onClick={resendVerificationEmail}
            className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
          >
            {isResendingVerification
              ? "Sending..."
              : "Resend verification email"}
          </Button>

          {resendMessage && (
            <p role="status" className="mt-2 text-sm text-muted-foreground">
              {resendMessage}
            </p>
          )}
        </div>
      )}

      <Button
        type="submit"
        className="mt-6 h-11 w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
