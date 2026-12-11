import { useState } from "react";
import * as z from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ResendVerificationEmail from "@/components/auth/resend-verification-email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MailCheck, ArrowLeft } from "lucide-react";
import { signupProfileSchema } from "@/lib/validations/auth";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";

export type SignupProfileData = { firstName: string; lastName: string };
export type SignupResult = {
  error?: string;
  success?: boolean;
};

type SignupProfileStepProps = {
  email: string;
  initialFirstName: string;
  initialLastName: string;
  onProfileChange: (data: SignupProfileData) => void;
  onProfileSubmit: (data: SignupProfileData) => Promise<SignupResult>;
  onBack: () => void;
};

export default function SignupProfileStep({
  email,
  initialFirstName,
  initialLastName,
  onProfileChange,
  onProfileSubmit,
  onBack,
}: SignupProfileStepProps) {
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<z.infer<typeof signupProfileSchema>>({
    resolver: zodResolver(signupProfileSchema),
    defaultValues: {
      firstName: initialFirstName,
      lastName: initialLastName,
    },
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  async function onSubmit(data: z.infer<typeof signupProfileSchema>) {
    form.clearErrors("root");

    try {
      const result = await onProfileSubmit(data);

      if (result.error) {
        form.setError("root", {
          message: result.error,
        });
      } else if (result.success) {
        setIsSuccess(true);
      } else {
        form.setError("root", {
          message: "Something went wrong. Please try again.",
        });
      }
    } catch {
      form.setError("root", {
        message: "Something went wrong. Please try again.",
      });
    }
  }

  function handleBack() {
    const data = form.getValues();

    onProfileChange(data);
    onBack();
  }

  if (isSuccess) {
    return (
      <section aria-labelledby="signup-success-title">
        <div className="space-y-3 text-center">
          <MailCheck
            className="mx-auto size-10 text-success"
            aria-hidden="true"
          />

          <h1
            id="signup-success-title"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            Check your email
          </h1>

          <p className="text-sm text-muted">
            If registration can be completed for this email address, you&apos;ll
            receive a verification link. Please check your inbox and spam
            folder. If you already have an account, try signing in or resetting
            your password.
          </p>
        </div>

        <ResendVerificationEmail email={email} />
      </section>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      aria-describedby={
        form.formState.errors.root ? "signup-root-error" : undefined
      }
    >
      <header className="flex gap-2 flex-col">
        <h1 className="text-center text-xl font-semibold text-foreground">
          Tell us about yourself
        </h1>
        <p className="text-center text-sm text-muted">Step 3 of 3</p>
      </header>

      <FieldGroup className="mt-6 grid gap-4 sm:grid-cols-2">
        <Controller
          name="firstName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="firstName"
                className="text-sm font-medium text-foreground"
              >
                First name
              </FieldLabel>
              <Input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("root");
                }}
                id="firstName"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "firstName-error" : undefined
                }
                autoComplete="given-name"
                placeholder="Alex"
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              {fieldState.invalid && (
                <FieldError id="firstName-error" errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
        <Controller
          name="lastName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="lastName"
                className="text-sm font-medium text-foreground"
              >
                Last name
              </FieldLabel>
              <Input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  form.clearErrors("root");
                }}
                id="lastName"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid ? "lastName-error" : undefined
                }
                autoComplete="family-name"
                placeholder="Morgan"
                className="h-11 aria-invalid:border-danger aria-invalid:ring-danger/20"
              />
              {fieldState.invalid && (
                <FieldError id="lastName-error" errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </FieldGroup>

      {form.formState.errors.root && (
        <div className="mt-4">
          <FieldError
            id="signup-root-error"
            errors={[form.formState.errors.root]}
          />
        </div>
      )}

      <Button
        type="submit"
        className="mt-4 h-11 w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? "Creating account..." : "Create account"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleBack}
        disabled={form.formState.isSubmitting}
        className="mt-2 w-full text-muted"
      >
        <ArrowLeft />
        Back
      </Button>
    </form>
  );
}
