import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  cta: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  cta,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-secondary/70 p-4 text-secondary-foreground">
        <Icon className="size-10" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      <Button className="mt-5 active:scale-[0.98]" onClick={onAction}>
        {cta}
      </Button>
    </div>
  );
}
