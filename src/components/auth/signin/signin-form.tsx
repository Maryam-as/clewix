import AuthBrand from "../auth-brand";
import AuthDivider from "../auth-divider";
import AuthFooter from "../auth-footer";
import AuthHeader from "../auth-header";
import AuthProviderButtons from "../auth-provider-buttons";
import AuthShell from "../auth-shell";

import SigninEmailForm from "./signin-email-form";
import SocialEmailVerification from "./social-email-verification";

type SigninFormProps = {
  socialError: string | null;
};

export default function SigninForm({ socialError }: SigninFormProps) {
  const requiresEmailVerification = socialError === "email_not_verified";

  return (
    <AuthShell>
      <AuthBrand />

      {requiresEmailVerification ? (
        <SocialEmailVerification />
      ) : (
        <>
          <AuthHeader
            title="Welcome back"
            subtitle="Sign in to your account to pick up where you left off"
          />

          <AuthProviderButtons socialError={socialError} />

          <AuthDivider />

          <SigninEmailForm />

          <AuthFooter
            prompt="Don't have an account?"
            linkText="Sign up"
            href="/signup"
          />
        </>
      )}
    </AuthShell>
  );
}
