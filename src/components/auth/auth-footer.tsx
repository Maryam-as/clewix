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
      <Link
        href={href}
        className="inline-flex items-center rounded-lg border border-transparent px-2 py-1 text-primary underline-offset-4 transition-all outline-none hover:underline focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
      >
        {linkText}
      </Link>
    </p>
  );
}
