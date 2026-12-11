import SignupForm from "@/components/auth/signup/signup-form";

type SignupPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { error } = await searchParams;
  const socialError = Array.isArray(error)
    ? (error[0] ?? null)
    : (error ?? null);

  return <SignupForm socialError={socialError} />;
}
