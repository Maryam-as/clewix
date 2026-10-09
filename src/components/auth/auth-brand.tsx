import ClewixLogo from "../brand/clewix-logo";

export default function AuthBrand() {
  return (
    <div className="mb-6 flex justify-center">
      <div className="flex items-center">
        <ClewixLogo className="size-8 text-primary" />
        <span className="text-xl font-semibold tracking-tight text-foreground">
          Clewix
        </span>
      </div>
    </div>
  );
}
