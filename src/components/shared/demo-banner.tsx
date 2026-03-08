import { DEMO_BANNER_TEXT } from "@/lib/constants";

export function DemoBanner() {
  return (
    <div
      className="border-b border-border/80 bg-secondary/60 px-4 py-2 text-center text-sm text-secondary-foreground"
      style={{ zIndex: "var(--z-banner)" }}
    >
      {DEMO_BANNER_TEXT}
    </div>
  );
}
