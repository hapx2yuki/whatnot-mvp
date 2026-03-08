import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in-0">
      <Card className="glass-panel hover:shadow-md transition-shadow duration-150">
        <CardHeader>
          <Skeleton className="h-7 w-44" />
          <Skeleton className="mt-2 h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-16 w-full rounded-2xl" />
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow duration-150">
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-20" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardContent className="pt-6">
            <Skeleton className="h-72 w-full rounded-2xl" />
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardContent className="pt-6">
            <Skeleton className="h-72 w-full rounded-2xl" />
          </CardContent>
        </Card>
      </div>
      <Card className="hover:shadow-md transition-shadow duration-150">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function GridSkeleton({ count }: { count: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 animate-in fade-in-0">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow duration-150">
          <CardContent className="space-y-4 pt-6">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="space-y-4 animate-in fade-in-0">
      <div className="grid gap-4 md:grid-cols-[1.2fr_180px_180px_auto]">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
      <div className="rounded-3xl border border-border bg-card p-4">
        <div className="grid grid-cols-5 gap-4 border-b pb-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="text-sm font-medium text-muted-foreground">
              項目
            </div>
          ))}
        </div>
        <div className="space-y-3 pt-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr] animate-in fade-in-0">
      <Skeleton className="h-96 w-full rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-44 w-full rounded-3xl" />
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] animate-in fade-in-0">
      <Card className="hover:shadow-md transition-shadow duration-150">
        <CardContent className="space-y-5 pt-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="hover:shadow-md transition-shadow duration-150">
        <CardContent className="space-y-4 pt-6">
          <Skeleton className="h-52 w-full rounded-3xl" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </CardContent>
      </Card>
    </div>
  );
}
