"use client";

import { type ReactNode, useState } from "react";
import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck, InfoIcon } from "lucide-react";

import AuthShell from "@/components/auth/auth-shell";
import AuthBrand from "@/components/auth/auth-brand";
import AuthHeader from "@/components/auth/auth-header";
import AuthFooter from "@/components/auth/auth-footer";

import { authClient } from "@/lib/auth-client";
import { emailSchema } from "@/lib/validations/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";

const REQUEST_ERROR =
  "We couldn't process your request. Please try again in a moment.";

type ForgotPasswordInput = z.input<typeof emailSchema>;
type ForgotPasswordValues = z.output<typeof emailSchema>;

export default function ForgotPasswordForm() {
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ForgotPasswordInput, unknown, ForgotPasswordValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: ForgotPasswordValues) {
    form.clearErrors("root");

    try {
      const { error } = await authClient.requestPasswordReset({
        email: values.email,
        redirectTo: "/reset-password",
      });

      if (error) {
        form.setError("root", {
          message: REQUEST_ERROR,
        });
        return;
      }

      setIsSuccess(true);
    } catch {
      form.setError("root", {
        message: REQUEST_ERROR,
      });
    }
  }

  let formContent: ReactNode;

  if (isSuccess) {
    formContent = (
      <div className="mt-6">
        <h2 className="mb-2 flex items-center gap-2 text-md font-semibold text-foreground">
          <InfoIcon aria-hidden="true" className="size-4" />
          What&apos;s next?
        </h2>
        <div className="rounded-lg bg-surface p-4 text-sm text-muted">
          Check your inbox and spam folder. Follow the link in the email to
          reset your password.
        </div>
      </div>
    );
  } else {
    formContent = (
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6">
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email">Email address</FieldLabel>
                <Input
                  {...field}
                  onChange={(event) => {
                    field.onChange(event);
                    form.clearErrors("root");
                  }}
                  type="email"
                  id="email"
                  aria-invalid={fieldState.invalid}
                  aria-describedby={
                    fieldState.invalid ? "email-error" : undefined
                  }
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
                />
                {fieldState.invalid && (
                  <FieldError id="email-error" errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        {form.formState.errors.root && (
          <div className="mt-4">
            <FieldError errors={[form.formState.errors.root]} />
          </div>
        )}

        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="mt-6 h-11 w-full"
        >
          {form.formState.isSubmitting ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    );
  }

  return (
    <AuthShell>
      {isSuccess ? (
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <MailCheck aria-hidden="true" className="size-7" />
        </div>
      ) : (
        <AuthBrand />
      )}

      <AuthHeader
        title={isSuccess ? "Check your email" : "Forgot your password?"}
        subtitle={
          isSuccess
            ? "If an account exists for that email address, we'll send you a password reset link shortly."
            : "Enter your email address and we'll send you a link to reset your password."
        }
        subtitleRole={isSuccess ? "status" : undefined}
      />

      {formContent}

      <AuthFooter
        prompt={isSuccess ? "Back to" : "Remember your password?"}
        linkText="Sign in"
        href="/signin"
      />
    </AuthShell>
  );
}
