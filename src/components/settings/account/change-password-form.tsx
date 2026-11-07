"use client";

import { useState } from "react";

import * as z from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import PasswordInput from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { changePasswordSchema } from "@/lib/validations/auth";

type ChangePasswordInput = z.input<typeof changePasswordSchema>;
type ChangePasswordValues = z.output<typeof changePasswordSchema>;

const CHANGE_PASSWORD_ERROR =
  "We couldn't update your password. Please try again.";

const CHANGE_PASSWORD_EXCEPTION =
  "Something went wrong. Please check your connection and try again.";

export default function ChangePasswordForm() {
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ChangePasswordInput, unknown, ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: ChangePasswordValues) {
    form.clearErrors();
    setIsSuccess(false);

    if (values.currentPassword === values.newPassword) {
      form.setError("newPassword", {
        type: "validate",
        message:
          "Your new password must be different from your current password.",
      });
      return;
    }

    try {
      const { error } = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        switch (error.code) {
          case "INVALID_PASSWORD":
            form.setError("currentPassword", {
              type: "server",
              message: "Your current password is incorrect.",
            });
            break;

          case "SESSION_EXPIRED":
            form.setError("root", {
              type: "server",
              message: "Your session has expired. Please sign in again.",
            });
            break;

          case "CREDENTIAL_ACCOUNT_NOT_FOUND":
            form.setError("root", {
              type: "server",
              message: "This account doesn't have a password set.",
            });
            break;

          default:
            form.setError("root", {
              type: "server",
              message: CHANGE_PASSWORD_ERROR,
            });
        }

        return;
      }

      form.reset();
      setIsSuccess(true);
    } catch {
      form.setError("root", {
        type: "server",
        message: CHANGE_PASSWORD_EXCEPTION,
      });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup>
        <Controller
          name="currentPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="currentPassword">
                Current password
              </FieldLabel>
              <PasswordInput
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("currentPassword");
                  form.clearErrors("root");
                  setIsSuccess(false);
                }}
                id="currentPassword"
                autoComplete="current-password"
                placeholder="Enter your current password"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "currentPassword-error" : undefined
                }
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              {fieldState.invalid && (
                <FieldError
                  id="currentPassword-error"
                  errors={[fieldState.error]}
                />
              )}
            </Field>
          )}
        />

        <Controller
          name="newPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="newPassword">New password</FieldLabel>
              <PasswordInput
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("root");
                  setIsSuccess(false);
                }}
                id="newPassword"
                autoComplete="new-password"
                placeholder="Enter your new password"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "newPassword-error" : undefined
                }
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              <FieldDescription>Use at least 8 characters.</FieldDescription>
              {fieldState.invalid && (
                <FieldError
                  id="newPassword-error"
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
                  setIsSuccess(false);
                }}
                id="confirmPassword"
                autoComplete="new-password"
                placeholder="Confirm your new password"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "confirmPassword-error" : undefined
                }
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
        <FieldError errors={[form.formState.errors.root]} />
      )}

      {isSuccess && (
        <p role="status" className="text-sm text-success">
          Your password has been updated successfully.
        </p>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="h-11"
        >
          {form.formState.isSubmitting ? "Updating..." : "Update password"}
        </Button>
      </div>
    </form>
  );
}
