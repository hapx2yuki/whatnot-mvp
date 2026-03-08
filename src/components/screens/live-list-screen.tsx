"use client";

import { startTransition, useDeferredValue, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Filter, Radio } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingArt } from "@/components/shared/listing-art";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControl } from "@/components/shared/pagination-control";
import { GridSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { DEBOUNCE_MS } from "@/lib/constants";
import { fetchJson } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import { useDebounce } from "@/hooks/use-debounce";
import type { ApiListResponse } from "@/lib/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

interface LiveSessionCard {
  id: string;
  title: string;
  featuredCategory: string;
  trustHighlight: string;
  startsAt: string;
  viewers: number;
  reservationCount: number;
  status: string;
  offerMode: string;
  seller: {
    id: string;
    name: string;
    avatarLabel: string;
    trustBadge: string;
  };
}

export function LiveListScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("startsAt");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState("12");

  const deferredSearch = useDeferredValue(search);
  const debouncedSearch = useDebounce(deferredSearch, DEBOUNCE_MS);

  const query = new URLSearchParams({
    page: String(page),
    per_page: perPage,
    q: debouncedSearch,
    sort_by: sortBy,
    order,
  });

  if (category !== "all") {
    query.set("category", category);
  }
  if (status !== "all") {
    query.set("status", status);
  }

  const { data, error, isLoading, refetch } =
    useApiResource<ApiListResponse<LiveSessionCard>>(`/api/live-sessions?${query.toString()}`);

  const filterControls = (
    <>
      <Select
        value={category}
        onValueChange={(value) => {
          if (!value) {
            return;
          }
          startTransition(() => {
            setCategory(value);
            setPage(1);
          });
        }}
      >
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="カテゴリ" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">すべてのカテゴリ</SelectItem>
          <SelectItem value="ポケモンカード">ポケモンカード</SelectItem>
          <SelectItem value="ワンピースカード">ワンピースカード</SelectItem>
          <SelectItem value="遊戯王">遊戯王</SelectItem>
          <SelectItem value="未開封商品">未開封商品</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={status}
        onValueChange={(value) => {
          if (!value) {
            return;
          }
          startTransition(() => {
            setStatus(value);
            setPage(1);
          });
        }}
      >
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="配信状態" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">すべての状態</SelectItem>
          <SelectItem value="開始前">開始前</SelectItem>
          <SelectItem value="配信中">配信中</SelectItem>
          <SelectItem value="終了">終了</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={`${sortBy}:${order}`}
        onValueChange={(value) => {
          if (!value) {
            return;
          }
          const [nextSortBy, nextOrder] = value.split(":");
          startTransition(() => {
            setSortBy(nextSortBy);
            setOrder(nextOrder);
          });
        }}
      >
        <SelectTrigger className="w-full md:w-[190px]">
          <SelectValue placeholder="並び順" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="startsAt:asc">開始時刻が近い順</SelectItem>
          <SelectItem value="popularityScore:desc">人気順</SelectItem>
          <SelectItem value="reservationCount:desc">予約数が多い順</SelectItem>
        </SelectContent>
      </Select>
    </>
  );

  async function reserveSession(liveSessionId: string) {
    try {
      await fetchJson(`/api/live-sessions/${liveSessionId}/reservation`, {
        method: "POST",
        body: JSON.stringify({ notify: true }),
      });
      toast.success("ライブ予約を保存しました。");
      void refetch();
    } catch (reserveError) {
      toast.error(reserveError instanceof Error ? reserveError.message : "予約に失敗しました。");
    }
  }

  if (isLoading) {
    return <GridSkeleton count={6} />;
  }

  if (error) {
    return (
      <ErrorState
        title="ライブ一覧を表示できません"
        description="ライブ一覧の取得に失敗しました。時間をおいて再試行してください。"
        retryLabel="一覧を再取得"
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        icon={Radio}
        title="条件に合うライブがありません"
        description="フォロー中 seller の予定を確認し、通知予約を作成しましょう。"
        cta="フォロー中を確認する"
        onAction={() => router.push("/account")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="ライブ一覧"
        description="信頼条件を確認しながら、今夜の配信を比較して参加できます。"
      />

      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 md:flex-row md:items-center">
        <Input
          value={search}
          onChange={(event) => {
            startTransition(() => {
              setSearch(event.target.value);
              setPage(1);
            });
          }}
          placeholder="配信タイトル、seller 名、カード名を検索"
          className="h-11 flex-1"
        />
        <div className="hidden gap-3 md:flex">{filterControls}</div>
        <Sheet>
          <SheetTrigger render={<Button variant="outline" className="md:hidden active:scale-[0.98]" />}>
            <Filter />
            絞り込み
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>表示条件</SheetTitle>
              <SheetDescription>カテゴリ、状態、並び順を変更できます。</SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-4">{filterControls}</div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.data.map((session) => (
          <Card key={session.id} className="overflow-hidden hover:shadow-md transition-shadow duration-150">
            <CardContent className="space-y-4 pt-6">
              <ListingArt category={session.featuredCategory} label={session.title} className="h-44" />
              <div className="flex items-center justify-between gap-3">
                <StatusBadge label={session.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(session.startsAt)}</span>
              </div>
              <div>
                <CardTitle className="text-xl">{session.title}</CardTitle>
                <CardDescription className="mt-2">{session.trustHighlight}</CardDescription>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-muted/40 p-3">
                <Avatar className="size-11">
                  <AvatarFallback>{session.seller.avatarLabel}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{session.seller.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{session.seller.trustBadge}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                  <p className="text-muted-foreground">視聴中</p>
                  <p className="mt-1 font-semibold">{session.viewers}人</p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                  <p className="text-muted-foreground">予約数</p>
                  <p className="mt-1 font-semibold">{session.reservationCount}件</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 active:scale-[0.98]"
                  onClick={() => void reserveSession(session.id)}
                >
                  <Bell />
                  開始10分前に通知
                </Button>
                <Button
                  className="flex-1 active:scale-[0.98]"
                  onClick={() => router.push(`/listings/${session.id.replace("live", "listing")}`)}
                >
                  詳細へ進む
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground">
          全{data.meta.total}件中 {(data.meta.page - 1) * data.meta.per_page + 1}-
          {Math.min(data.meta.page * data.meta.per_page, data.meta.total)}件を表示
        </p>
        <div className="flex items-center gap-3">
          <Select
            value={perPage}
            onValueChange={(value) => {
              if (!value) {
                return;
              }
              startTransition(() => setPerPage(value));
            }}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="表示件数" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="12">12件表示</SelectItem>
              <SelectItem value="24">24件表示</SelectItem>
              <SelectItem value="48">48件表示</SelectItem>
            </SelectContent>
          </Select>
          <PaginationControl page={data.meta.page} totalPages={data.meta.total_pages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
