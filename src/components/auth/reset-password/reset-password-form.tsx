"use client";

import { useState } from "react";

import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import AuthShell from "@/components/auth/auth-shell";
import AuthBrand from "@/components/auth/auth-brand";
import AuthHeader from "@/components/auth/auth-header";
import AuthFooter from "@/components/auth/auth-footer";
import PasswordInput from "@/components/auth/password-input";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
  FieldDescription,
} from "@/components/ui/field";

const INVALID_LINK_MESSAGE =
  "This password reset link is invalid or has expired. Please request a new one.";

type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
type ResetPasswordValues = z.output<typeof resetPasswordSchema>;

const RESET_ERROR =
  "We couldn't reset your password. Please try again or request a new link.";

type ResetPasswordFormProps = {
  token?: string;
  error?: string;
};

export default function ResetPasswordForm({
  token,
  error,
}: ResetPasswordFormProps) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [isInvalidToken, setIsInvalidToken] = useState(
    error === "INVALID_TOKEN" || !token,
  );

  const form = useForm<ResetPasswordInput, unknown, ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: ResetPasswordValues) {
    form.clearErrors("root");

    if (!token) {
      form.setError("root", { message: RESET_ERROR });
      return;
    }

    try {
      const { data, error } = await authClient.resetPassword({
        newPassword: values.password,
        token,
      });

      if (error?.code === "INVALID_TOKEN") {
        setIsInvalidToken(true);
        return;
      }

      if (error || !data?.status) {
        form.setError("root", { message: RESET_ERROR });
        return;
      }

      setIsSuccess(true);
    } catch {
      form.setError("root", { message: RESET_ERROR });
    }
  }

  if (isInvalidToken) {
    return (
      <AuthShell>
        <AuthBrand />

        <AuthHeader
          title="Invalid or expired link"
          subtitle={INVALID_LINK_MESSAGE}
        />

        <AuthFooter
          prompt="Need a new link?"
          linkText="Forgot password"
          href="/forgot-password"
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthBrand />
      {isSuccess ? (
        <AuthHeader
          title="Password reset successful"
          subtitle="Your password has been updated. You can now sign in with your new password."
        />
      ) : (
        <>
          <AuthHeader
            title="Reset your password"
            subtitle="Choose a new password for your account."
          />
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6">
            <FieldGroup>
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">New password</FieldLabel>
                    <PasswordInput
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        form.clearErrors("root");
                      }}
                      id="password"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.invalid ? "password-error" : undefined
                      }
                      autoComplete="new-password"
                      placeholder="Enter your new password"
                      className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
                    />
                    <FieldDescription>
                      Use at least 8 characters.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError
                        id="password-error"
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="confirmPassword">
                      Confirm new password
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        form.clearErrors("root");
                      }}
                      id="confirmPassword"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.invalid ? "confirmPassword-error" : undefined
                      }
                      autoComplete="new-password"
                      placeholder="Confirm your new password"
                      className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
                    />
                    {fieldState.invalid && (
                      <FieldError
                        id="confirmPassword-error"
                        errors={[fieldState.error]}
                      />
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
              {form.formState.isSubmitting ? "Resetting..." : "Reset password"}
            </Button>
          </form>
        </>
      )}

      <AuthFooter
        prompt={
          isSuccess ? "Ready to continue?" : "Already reset your password?"
        }
        linkText="Sign in"
        href="/signin"
      />
    </AuthShell>
  );
}
