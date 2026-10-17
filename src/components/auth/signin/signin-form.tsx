import AuthBrand from "../auth-brand";
import AuthDivider from "../auth-divider";
import AuthFooter from "../auth-footer";
import AuthHeader from "../auth-header";
import AuthProviderButtons from "../auth-provider-buttons";
import AuthShell from "../auth-shell";
import SigninEmailForm from "./signin-email-form";

export default function SigninForm() {
  return (
    <AuthShell>
      <AuthBrand />
      <AuthHeader
        title="Welcome back"
        subtitle="Sign in to your account to pick up where you left off"
      />
      <AuthProviderButtons />
      <AuthDivider />
      <SigninEmailForm />
      <AuthFooter
        prompt="Don't have an account?"
        linkText="Sign up"
        href="/signup"
      />
    </AuthShell>
  );
}
