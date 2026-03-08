"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, PackagePlus, Truck, Video } from "lucide-react";
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DashboardSkeleton } from "@/components/shared/skeletons";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { useApiResource } from "@/hooks/use-api-resource";
import { formatDateTime, formatYen } from "@/lib/format";
import type { ApiSingleResponse, DashboardOverview } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

export function DashboardScreen() {
  const router = useRouter();
  const { data, error, isLoading, refetch } =
    useApiResource<ApiSingleResponse<DashboardOverview>>("/api/dashboard/overview");

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="ダッシュボードを表示できません"
        description="指標の取得に失敗しました。通信状況を確認して再読み込みしてください。"
        retryLabel="再読み込み"
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data || data.data.activities.length === 0) {
    return (
      <EmptyState
        icon={Video}
        title="まだ実績がありません"
        description="最初の出品を登録して最初のライブ準備を始めましょう。"
        cta="新規出品を作成する"
        onAction={() => router.push("/listings/editor")}
      />
    );
  }

  const overview = data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="ダッシュボード"
        description="本日の売上、配送対応、次の配信準備をまとめて確認できます。"
        actions={
          <>
            <Button variant="outline" onClick={() => router.push("/transactions")} className="active:scale-[0.98]">
              <Truck />
              未発送を確認
            </Button>
            <Button onClick={() => router.push("/listings/editor")} className="active:scale-[0.98]">
              <PackagePlus />
              新規出品
            </Button>
          </>
        }
      />

      <Card className="glass-panel border-primary/10 hover:shadow-md transition-shadow duration-150">
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <CardDescription>今日の信頼成約GMV</CardDescription>
            <CardTitle className="mt-2 text-4xl font-bold">{formatYen(overview.heroValueYen)}</CardTitle>
          </div>
          <div className="rounded-2xl bg-primary/8 px-4 py-3 text-sm text-primary">
            前週比 +{overview.heroDeltaPercent}% / 配送SLAと鑑定説明を満たした成約を集計
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overview.kpis.map((kpi) => (
          <Card key={kpi.id} className="hover:shadow-md transition-shadow duration-150">
            <CardHeader className="gap-2">
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-2xl">{kpi.value}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium text-primary">{kpi.deltaLabel}</p>
              <p className="text-muted-foreground">{kpi.helper}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>成約GMVトレンド</CardTitle>
            <CardDescription>直近8日間の売上推移と購入転換率を表示します。</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overview.lineChart}>
                <XAxis dataKey="label" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip
                  formatter={(value) =>
                    typeof value === "number" ? formatYen(value) : String(value ?? "")
                  }
                  labelFormatter={(label) => `${String(label ?? "")} の売上`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="gmvYen"
                  name="売上"
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="conversionRate"
                  name="転換率"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>カテゴリ別売上構成</CardTitle>
            <CardDescription>高額帯の売上が集中しているカテゴリを表示します。</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  formatter={(value) =>
                    typeof value === "number" ? formatYen(value) : String(value ?? "")
                  }
                />
                <Legend />
                <Pie data={overview.categoryChart} dataKey="amountYen" nameKey="name" innerRadius={60} outerRadius={90} animationDuration={800}>
                  {overview.categoryChart.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="hover:shadow-md transition-shadow duration-150">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>直近アクティビティ</CardTitle>
            <CardDescription>配送、質問、価格操作の次アクションを整理しています。</CardDescription>
          </div>
          <Button variant="ghost" onClick={() => router.push("/transactions")} className="active:scale-[0.98]">
            取引管理へ
            <ArrowRight />
          </Button>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-72">
            <div className="space-y-3">
              {overview.activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-muted/30 p-4 hover:bg-muted/50 transition-colors duration-150"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{activity.eventType}</p>
                    <span className="text-xs text-muted-foreground">{formatDateTime(activity.at)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {activity.actor} / {activity.target}
                  </p>
                  <p className="text-sm">{activity.nextAction}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
