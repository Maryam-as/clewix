type AuthHeaderProps = {
  title: string;
  subtitle: string;
};

export default function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <header>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>

      <p className="mt-2 text-center text-sm font-medium text-muted">
        {subtitle}
      </p>
    </header>
  );
}
