import Link from "next/link";

type AuthFooterProps = {
  prompt: string;
  linkText: string;
  href: string;
};

export default function AuthFooter({
  prompt,
  linkText,
  href,
}: AuthFooterProps) {
  return (
    <p className="mt-6 text-center text-sm text-muted">
      {prompt}{" "}
      <Link href={href} className="text-primary hover:underline">
        {linkText}
      </Link>
    </p>
  );
}
