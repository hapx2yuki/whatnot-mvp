import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
}: ErrorStateProps) {
  return (
    <Alert variant="destructive" className="rounded-3xl">
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="mt-3 flex flex-col gap-3 text-sm">
        <span>{description}</span>
        <div>
          <Button variant="outline" className="bg-background active:scale-[0.98]" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
