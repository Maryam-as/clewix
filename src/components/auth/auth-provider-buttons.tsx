import { GoogleIcon, MicrosoftIcon, GitHubIcon } from "./provider-icons";
import { Button } from "@/components/ui/button";

export default function AuthProviderButtons() {
  return (
    <section
      aria-label="Social authentication options"
      className="mt-6 flex flex-col gap-2"
    >
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
      >
        <GoogleIcon className="size-4" />
        Continue with Google
      </Button>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
      >
        <MicrosoftIcon className="size-4" />
        Continue with Microsoft
      </Button>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
      >
        <GitHubIcon className="size-4" />
        Continue with GitHub
      </Button>
    </section>
  );
}
