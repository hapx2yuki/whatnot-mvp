"use client";

import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { Search, Truck } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TransactionRow {
  id: string;
  buyerName: string;
  listingTitle: string;
  amountYen: number;
  status: string;
  priority: string;
  updatedAt: string;
  dueAt: string;
  note: string;
  shipmentStatus: string;
}

export function TransactionsScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRow | null>(null);
  const [shippingDialog, setShippingDialog] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("JP-9901-4400");

  const deferredSearch = useDeferredValue(search);
  const debouncedSearch = useDebounce(deferredSearch, DEBOUNCE_MS);

  const query = new URLSearchParams({
    page: String(page),
    per_page: "10",
    q: debouncedSearch,
    sort_by: "dueAt",
    order: "asc",
  });

  if (status !== "all") {
    query.set("status", status);
  }

  const { data, error, isLoading, refetch } =
    useApiResource<ApiListResponse<TransactionRow>>(`/api/transactions?${query.toString()}`);

  const columns = useMemo<DataTableColumn<TransactionRow>[]>(
    () => [
      {
        key: "listingTitle",
        header: "対象商品",
        cell: (row) => (
          <div className="space-y-1">
            <p className="font-medium">{row.listingTitle}</p>
            <p className="text-xs text-muted-foreground">{row.buyerName}</p>
          </div>
        ),
      },
      {
        key: "amountYen",
        header: "金額",
        cell: (row) => <span className="font-medium">{formatYen(row.amountYen)}</span>,
      },
      {
        key: "status",
        header: "状態",
        cell: (row) => <StatusBadge label={row.status} />,
      },
      {
        key: "priority",
        header: "優先度",
        cell: (row) => <StatusBadge label={row.priority === "高" ? "問い合わせ対応中" : "入金済み"} />,
      },
      {
        key: "dueAt",
        header: "期限",
        cell: (row) => formatDateTime(row.dueAt),
      },
      {
        key: "actions",
        header: "次アクション",
        cell: (row) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedTransaction(row);
            }}
          >
            詳細を見る
          </Button>
        ),
      },
    ],
    []
  );

  async function markShipped() {
    if (!selectedTransaction) {
      return;
    }

    try {
      await fetchJson<ApiSingleResponse<{ updated: boolean }>>(
        `/api/transactions/${selectedTransaction.id}/shipments`,
        {
          method: "PUT",
          body: JSON.stringify({
            shipmentStatus: "発送済み",
            shipmentTrackingNumber: trackingNumber,
          }),
        }
      );
      setShippingDialog(false);
      toast.success("発送完了を登録しました。");
      void refetch();
    } catch (shipmentError) {
      toast.error(shipmentError instanceof Error ? shipmentError.message : "発送登録に失敗しました。");
    }
  }

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="取引一覧を表示できません"
        description="取引データの同期に失敗しました。再試行してください。"
        retryLabel="取引を再取得"
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title="未処理の取引はありません"
        description="次のライブ準備へ進みましょう。"
        cta="ライブ準備を開く"
        onAction={() => (window.location.href = "/live-control")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="取引一覧"
        description="入金、鑑定、発送、問い合わせを優先度順に処理できます。"
      />

      <div className="space-y-4 rounded-3xl border border-border bg-card p-4">
        <Tabs value={status} onValueChange={(value) => startTransition(() => setStatus(value))}>
          <TabsList variant="line">
            <TabsTrigger value="all">すべて</TabsTrigger>
            <TabsTrigger value="発送準備">未発送</TabsTrigger>
            <TabsTrigger value="鑑定保留">鑑定保留</TabsTrigger>
            <TabsTrigger value="問い合わせ対応中">要返信</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-11 pl-9"
              value={search}
              onChange={(event) => {
                startTransition(() => {
                  setSearch(event.target.value);
                  setPage(1);
                });
              }}
              placeholder="buyer 名、商品名、取引IDを検索"
            />
          </div>
        </div>
      </div>

      <div className="hidden rounded-3xl border border-border bg-card p-4 md:block">
        <DataTable rows={data.data} columns={columns} onRowClick={(row) => setSelectedTransaction(row)} />
      </div>

      <div className="grid gap-4 md:hidden">
        {data.data.map((transaction) => (
          <Card key={transaction.id} className="hover:shadow-md transition-shadow duration-150">
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between gap-3">
                <StatusBadge label={transaction.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(transaction.dueAt)}</span>
              </div>
              <div>
                <p className="font-semibold">{transaction.listingTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">{transaction.buyerName}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">{formatYen(transaction.amountYen)}</span>
                <Button variant="outline" onClick={() => setSelectedTransaction(transaction)}>
                  詳細を見る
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

      <Sheet open={Boolean(selectedTransaction)} onOpenChange={(open) => !open && setSelectedTransaction(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>取引詳細</SheetTitle>
            <SheetDescription>配送、問い合わせ、鑑定状況をまとめて確認できます。</SheetDescription>
          </SheetHeader>
          {selectedTransaction ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{selectedTransaction.listingTitle}</p>
                  <StatusBadge label={selectedTransaction.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{selectedTransaction.note}</p>
              </div>
              <div className="space-y-3 rounded-3xl border border-border bg-background/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">buyer</span>
                  <span className="font-medium">{selectedTransaction.buyerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">期限</span>
                  <span className="font-medium">{formatDateTime(selectedTransaction.dueAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">配送状況</span>
                  <StatusBadge label={selectedTransaction.shipmentStatus} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => setShippingDialog(true)}>
                  発送完了を登録
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => toast.success("質問へ返信しました。")}
                >
                  返信済みにする
                </Button>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <Dialog open={shippingDialog} onOpenChange={setShippingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>発送完了を登録する</DialogTitle>
            <DialogDescription>追跡番号を入力して buyer に通知します。</DialogDescription>
          </DialogHeader>
          <Input value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShippingDialog(false)}>
              キャンセル
            </Button>
            <Button onClick={() => void markShipped()}>発送完了を登録</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
