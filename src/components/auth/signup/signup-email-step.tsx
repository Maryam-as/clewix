"use client";

import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { emailSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { ArrowLeft } from "lucide-react";
import AuthDivider from "../auth-divider";

type SignupEmailStepProps = {
  initialEmail: string;
  onEmailChange: (email: string) => void;
  onEmailSubmit: (email: string) => void;
  onChooseAnotherMethod: () => void;
};

export default function SignupEmailStep({
  initialEmail,
  onEmailChange,
  onEmailSubmit,
  onChooseAnotherMethod,
}: SignupEmailStepProps) {
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: initialEmail,
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  function onSubmit(data: z.infer<typeof emailSchema>) {
    onEmailSubmit(data.email);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <header className="flex flex-col gap-2">
        <h1 className="text-center text-xl font-semibold text-foreground">
          What&apos;s your work email?
        </h1>
        <p className="text-center text-sm text-muted">
          We&apos;ll use this to create your Clewix account.
        </p>
        <p className="text-center text-sm text-muted">Step 1 of 3</p>
      </header>

      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="mt-6">
            <FieldLabel
              htmlFor="email"
              className="text-sm font-medium text-foreground"
            >
              Work email
            </FieldLabel>
            <Input
              {...field}
              onChange={(event) => {
                field.onChange(event);
                onEmailChange(event.target.value);
              }}
              type="email"
              id="email"
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.invalid ? "email-error" : undefined}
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

      <Button type="submit" className="mt-4 h-11 w-full">
        Continue
      </Button>
      <AuthDivider />
      <Button
        type="button"
        variant="ghost"
        onClick={onChooseAnotherMethod}
        className="w-full text-muted"
      >
        <ArrowLeft /> Choose another sign-up method
      </Button>
    </form>
  );
}
