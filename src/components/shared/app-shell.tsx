import type { ReactNode } from "react";

import { DemoBanner } from "@/components/shared/demo-banner";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset className="min-h-screen bg-transparent">
        <DemoBanner />
        <div className="sticky top-0 z-[var(--z-header)] flex h-16 items-center gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur xl:px-8">
          <SidebarTrigger />
          <div>
            <p className="text-sm font-medium">ライブ販売と信頼対応</p>
            <p className="text-xs text-muted-foreground">
              今夜の配信準備、取引状況、次の一手をまとめて確認できます。
            </p>
          </div>
        </div>
        <main className="transition-all duration-200">
          <div className="mx-auto max-w-[1440px] p-4 xl:p-8">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
