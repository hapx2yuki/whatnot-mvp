import { STATUS_VARIANTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const successClassName =
  "border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-100";

export function StatusBadge({ label }: { label: keyof typeof STATUS_VARIANTS | string }) {
  const variant = STATUS_VARIANTS[label as keyof typeof STATUS_VARIANTS];

  if (variant === "success") {
    return <Badge className={cn(successClassName)}>{label}</Badge>;
  }

  return <Badge variant={variant ?? "secondary"}>{label}</Badge>;
}
