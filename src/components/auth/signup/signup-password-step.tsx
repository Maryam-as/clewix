"use client";

import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PasswordInput from "../password-input";
import { passwordSchema } from "@/lib/validations/auth";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";

type SignupPasswordStepProps = {
  email: string;
  initialPassword: string;
  onPasswordChange: (password: string) => void;
  onPasswordSubmit: (password: string) => void;
  onBack: () => void;
};

export default function SignupPasswordStep({
  email,
  initialPassword,
  onPasswordChange,
  onPasswordSubmit,
  onBack,
}: SignupPasswordStepProps) {
  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: initialPassword,
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  function onSubmit(data: z.infer<typeof passwordSchema>) {
    onPasswordSubmit(data.password);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <header className="flex flex-col gap-2">
        <h1 className="text-center text-xl font-semibold text-foreground">
          Create a password
        </h1>
        <p className="text-center text-sm text-muted">Step 2 of 3</p>
      </header>

      <input
        type="email"
        name="username"
        value={email}
        autoComplete="username"
        readOnly
        tabIndex={-1}
        className="sr-only"
      />

      <Controller
        name="password"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="mt-6">
            <FieldLabel
              htmlFor="password"
              className="text-sm font-medium text-foreground"
            >
              Password
            </FieldLabel>
            <PasswordInput
              {...field}
              id="password"
              onChange={(event) => {
                field.onChange(event);
                onPasswordChange(event.target.value);
              }}
              aria-invalid={fieldState.invalid}
              aria-describedby={
                fieldState.invalid ? "password-error" : undefined
              }
              autoComplete="new-password"
              placeholder="Enter your password"
              className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
            />
            <FieldDescription>At least 8 characters</FieldDescription>
            {fieldState.invalid && (
              <FieldError id="password-error" errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      <Button type="submit" className="mt-4 h-11 w-full">
        Continue
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mt-2 w-full text-muted"
      >
        <ArrowLeft />
        Back
      </Button>
    </form>
  );
}
