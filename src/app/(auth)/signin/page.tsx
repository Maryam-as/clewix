import SigninForm from "@/components/auth/signin/signin-form";

type SigninPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

export default async function SigninPage({ searchParams }: SigninPageProps) {
  const { error } = await searchParams;
  const socialError = Array.isArray(error)
    ? (error[0] ?? null)
    : (error ?? null);

  return <SigninForm socialError={socialError} />;
}
