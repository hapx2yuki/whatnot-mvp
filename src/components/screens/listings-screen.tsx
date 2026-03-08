"use client";

import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingArt } from "@/components/shared/listing-art";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControl } from "@/components/shared/pagination-control";
import { TableSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { DEBOUNCE_MS } from "@/lib/constants";
import { fetchJson } from "@/lib/fetcher";
import { formatDateTime, formatYen } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import { useDebounce } from "@/hooks/use-debounce";
import type { ApiListResponse, ApiSingleResponse } from "@/lib/types";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ListingRow {
  id: string;
  title: string;
  category: string;
  conditionRank: string;
  priceYen: number;
  watchers: number;
  status: string;
  updatedAt: string;
  liveSessionId?: string;
}

export function ListingsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ListingRow | null>(null);
  const [assignLiveSessionId, setAssignLiveSessionId] = useState("live-01");

  const deferredSearch = useDeferredValue(search);
  const debouncedSearch = useDebounce(deferredSearch, DEBOUNCE_MS);

  const query = new URLSearchParams({
    page: String(page),
    per_page: "10",
    q: debouncedSearch,
    sort_by: sortBy,
    order,
  });

  if (status !== "all") {
    query.set("status", status);
  }
  if (category !== "all") {
    query.set("category", category);
  }

  const { data, error, isLoading, refetch } =
    useApiResource<ApiListResponse<ListingRow>>(`/api/listings?${query.toString()}`);

  const columns = useMemo<DataTableColumn<ListingRow>[]>(
    () => [
      {
        key: "title",
        header: "商品",
        cell: (row) => (
          <div className="space-y-1">
            <p className="font-medium">{row.title}</p>
            <p className="text-xs text-muted-foreground">{row.category} / 状態ランク {row.conditionRank}</p>
          </div>
        ),
      },
      {
        key: "price",
        header: "価格",
        cell: (row) => <span className="font-medium">{formatYen(row.priceYen)}</span>,
      },
      {
        key: "watchers",
        header: "注目数",
        cell: (row) => `${row.watchers}人`,
      },
      {
        key: "status",
        header: "公開状態",
        cell: (row) => <StatusBadge label={row.status} />,
      },
      {
        key: "updatedAt",
        header: "更新日時",
        cell: (row) => formatDateTime(row.updatedAt),
      },
      {
        key: "actions",
        header: "操作",
        cell: (row) => (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                router.push(`/listings/${row.id}`);
              }}
            >
              プレビュー
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                setDeleteTarget(row);
              }}
            >
              削除
            </Button>
          </div>
        ),
      },
    ],
    [router]
  );

  async function deleteListing() {
    if (!deleteTarget) {
      return;
    }

    try {
      await fetchJson<ApiSingleResponse<{ deleted: boolean }>>(`/api/listings/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success("出品情報を保存しました。");
      setDeleteTarget(null);
      setSelectedIds((current) => current.filter((item) => item !== deleteTarget.id));
      void refetch();
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "削除に失敗しました。");
    }
  }

  async function assignLiveSession() {
    try {
      await Promise.all(
        selectedIds.map((listingId) =>
          fetchJson(`/api/listings/${listingId}`, {
            method: "PUT",
            body: JSON.stringify({ liveSessionId: assignLiveSessionId }),
          })
        )
      );
      setAssignOpen(false);
      setSelectedIds([]);
      toast.success("ライブ予約を保存しました。");
      void refetch();
    } catch (assignError) {
      toast.error(assignError instanceof Error ? assignError.message : "ライブ割り当てに失敗しました。");
    }
  }

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="出品一覧を表示できません"
        description="出品データの同期に失敗しました。再読み込み後も解消しない場合はサポートへ連絡してください。"
        retryLabel="出品を再取得"
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="まだ出品がありません"
        description="状態入力テンプレートを使って最初のカードを登録しましょう。"
        cta="最初の出品を作成する"
        onAction={() => router.push("/listings/editor")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="出品一覧"
        description="在庫、状態説明、ライブ割り当てをまとめて管理できます。"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setAssignOpen(true)}
              disabled={selectedIds.length === 0}
              className="active:scale-[0.98]"
            >
              今夜のライブに割り当てる
            </Button>
            <Button onClick={() => router.push("/listings/editor")} className="active:scale-[0.98]">
              <Plus />
              新規出品
            </Button>
          </>
        }
      />

      <div className="grid gap-4 rounded-3xl border border-border bg-card p-4 md:grid-cols-[1.3fr_180px_180px_190px]">
        <Input
          value={search}
          onChange={(event) => {
            startTransition(() => {
              setSearch(event.target.value);
              setPage(1);
            });
          }}
          placeholder="商品名、状態要約、管理メモを検索"
          className="h-11"
        />
        <Select
          value={status}
          onValueChange={(value) => {
            if (!value) {
              return;
            }
            startTransition(() => setStatus(value));
          }}
        >
          <SelectTrigger className="h-11 w-full">
            <SelectValue placeholder="公開状態" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべての状態</SelectItem>
            <SelectItem value="公開中">公開中</SelectItem>
            <SelectItem value="審査待ち">審査待ち</SelectItem>
            <SelectItem value="下書き">下書き</SelectItem>
            <SelectItem value="保留">保留</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={category}
          onValueChange={(value) => {
            if (!value) {
              return;
            }
            startTransition(() => setCategory(value));
          }}
        >
          <SelectTrigger className="h-11 w-full">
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
          <SelectTrigger className="h-11 w-full">
            <SelectValue placeholder="並び順" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updatedAt:desc">更新日時が新しい順</SelectItem>
            <SelectItem value="priceYen:desc">価格が高い順</SelectItem>
            <SelectItem value="watchers:desc">注目数が多い順</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="hidden rounded-3xl border border-border bg-card p-4 md:block">
        <DataTable
          rows={data.data}
          columns={columns}
          selectedIds={selectedIds}
          onToggleAll={(checked) => {
            setSelectedIds(checked ? data.data.map((row) => row.id) : []);
          }}
          onToggleRow={(rowId, checked) => {
            setSelectedIds((current) =>
              checked ? [...current, rowId] : current.filter((item) => item !== rowId)
            );
          }}
          onRowClick={(row) => router.push(`/listings/${row.id}/edit`)}
        />
      </div>

      <div className="grid gap-4 md:hidden">
        {data.data.map((listing) => (
          <Card key={listing.id} className="overflow-hidden hover:shadow-md transition-shadow duration-150">
            <CardContent className="space-y-4 pt-6">
              <ListingArt category={listing.category} label={listing.title} className="h-40" />
              <div className="flex items-center justify-between">
                <StatusBadge label={listing.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(listing.updatedAt)}</span>
              </div>
              <div>
                <p className="font-semibold">{listing.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  状態ランク {listing.conditionRank} / 注目 {listing.watchers}人
                </p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">{formatYen(listing.priceYen)}</span>
                <Button variant="outline" onClick={() => router.push(`/listings/${listing.id}`)}>
                  プレビュー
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
        <PaginationControl page={data.meta.page} totalPages={data.meta.total_pages} onPageChange={setPage} />
      </div>

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ライブへ割り当てる</DialogTitle>
            <DialogDescription>選択した出品を配信キューに追加します。</DialogDescription>
          </DialogHeader>
          <Select
            value={assignLiveSessionId}
            onValueChange={(value) => {
              if (value) {
                setAssignLiveSessionId(value);
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="配信を選択" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="live-01">今夜のポケカ高額枠</SelectItem>
              <SelectItem value="live-02">ワンピースカード 青系まとめ</SelectItem>
              <SelectItem value="live-06">旧裏カード 夜会</SelectItem>
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={() => void assignLiveSession()}>割り当てる</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>本当に削除しますか</AlertDialogTitle>
            <AlertDialogDescription>
              この操作は取り消せません。公開停止と一覧からの削除を同時に行います。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void deleteListing()}>
              <Trash2 />
              削除する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
