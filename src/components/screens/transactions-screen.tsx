"use client";

import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { CircleAlert, Clock3, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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

const TRACKING_NUMBER_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9-]{8,}$/;

function buildTrackingDraft(transaction: TransactionRow | null) {
  if (!transaction) {
    return "JP-9901-4400";
  }

  const suffix = transaction.id.split("-").at(-1)?.padStart(4, "0") ?? "4400";
  return `JP-${suffix}-4400`;
}

function getShippingPlan(transaction: TransactionRow | null) {
  if (!transaction) {
    return {
      leadTime: "追跡番号登録後、24時間以内に発送工程へ進みます。",
      coverage: "標準補償で配送し、発送記録を保存します。",
      nextAction: "登録後に購入者へ配送予定と追跡番号を通知します。",
    };
  }

  const isHighValue = transaction.amountYen >= 50000;
  const isInquiryOpen = transaction.status === "問い合わせ対応中" || transaction.priority === "高";

  return {
    leadTime: isHighValue
      ? "本日中に追跡番号を共有し、24時間以内に補償付き便へ引き渡します。"
      : "追跡番号共有後、24時間以内に集荷依頼を行います。",
    coverage: isHighValue
      ? "高額商品のため、補償付き配送と受取確認を必須にします。"
      : "標準配送ですが、梱包写真と発送控えを保存して差異に備えます。",
    nextAction: isInquiryOpen
      ? "発送通知とあわせて問い合わせ回答を再送し、到着予定を明記します。"
      : "購入者へ発送予定日と追跡番号を通知し、到着確認の導線を案内します。",
  };
}

export function TransactionsScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRow | null>(null);
  const [shippingDialog, setShippingDialog] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("JP-9901-4400");
  const [shippingError, setShippingError] = useState("");
  const [shippingSuccessMessage, setShippingSuccessMessage] = useState("");
  const [isSubmittingShipment, setIsSubmittingShipment] = useState(false);

  const deferredSearch = useDeferredValue(search);
  const debouncedSearch = useDebounce(deferredSearch, DEBOUNCE_MS);
  const shippingPlan = useMemo(
    () => getShippingPlan(selectedTransaction),
    [selectedTransaction]
  );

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

  useEffect(() => {
    if (!selectedTransaction) {
      return;
    }

    if (!shippingDialog) {
      setTrackingNumber(buildTrackingDraft(selectedTransaction));
      setShippingError("");
      setShippingSuccessMessage("");
      setIsSubmittingShipment(false);
    }
  }, [selectedTransaction, shippingDialog]);

  function openShippingDialog() {
    if (!selectedTransaction) {
      return;
    }

    setTrackingNumber(buildTrackingDraft(selectedTransaction));
    setShippingError("");
    setShippingSuccessMessage("");
    setIsSubmittingShipment(false);
    setShippingDialog(true);
  }

  async function markShipped() {
    if (!selectedTransaction || isSubmittingShipment) {
      return;
    }

    const normalizedTracking = trackingNumber.trim().toUpperCase();

    if (!normalizedTracking) {
      setShippingError("追跡番号を入力してください。発送通知を送る前に配送控えの番号が必要です。");
      return;
    }

    if (!TRACKING_NUMBER_PATTERN.test(normalizedTracking)) {
      setShippingError("追跡番号は英字と数字を含む8文字以上で入力してください。例: JP-9901-4400");
      return;
    }

    try {
      setIsSubmittingShipment(true);
      setShippingError("");
      await fetchJson<ApiSingleResponse<{ updated: boolean }>>(
        `/api/transactions/${selectedTransaction.id}/shipments`,
        {
          method: "PUT",
          body: JSON.stringify({
            shipmentStatus: "発送済み",
            shipmentTrackingNumber: normalizedTracking,
          }),
        }
      );
      setTrackingNumber(normalizedTracking);
      setShippingSuccessMessage(
        `追跡番号 ${normalizedTracking} を登録しました。購入者への通知と到着予定の共有をこのまま進められます。`
      );
      toast.success("発送完了を登録しました。");
      void refetch();
      window.setTimeout(() => {
        setShippingDialog(false);
        setShippingSuccessMessage("");
      }, 900);
    } catch (shipmentError) {
      const errorMessage =
        shipmentError instanceof Error ? shipmentError.message : "発送登録に失敗しました。";
      setShippingError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmittingShipment(false);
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
              placeholder="購入者名、商品名、取引IDを検索"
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
                  <span className="text-sm text-muted-foreground">購入者</span>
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
                <Button className="flex-1" onClick={openShippingDialog}>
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
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>発送完了を登録する</DialogTitle>
            <DialogDescription>
              追跡番号を登録する前に、配送見込み、補償条件、通知内容を確認できます。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Card size="sm" className="border border-border/80 bg-muted/30 py-0">
                <CardContent className="space-y-1 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock3 className="size-4 text-primary" />
                    配送見込み
                  </div>
                  <p className="text-sm text-muted-foreground">{shippingPlan.leadTime}</p>
                </CardContent>
              </Card>
              <Card size="sm" className="border border-border/80 bg-muted/30 py-0">
                <CardContent className="space-y-1 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <ShieldCheck className="size-4 text-primary" />
                    補償と記録
                  </div>
                  <p className="text-sm text-muted-foreground">{shippingPlan.coverage}</p>
                </CardContent>
              </Card>
              <Card size="sm" className="border border-border/80 bg-muted/30 py-0">
                <CardContent className="space-y-1 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <PackageCheck className="size-4 text-primary" />
                    次アクション
                  </div>
                  <p className="text-sm text-muted-foreground">{shippingPlan.nextAction}</p>
                </CardContent>
              </Card>
            </div>

            <div className="rounded-3xl border border-border bg-background/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{selectedTransaction?.listingTitle}</p>
                  <p className="text-sm text-muted-foreground">{selectedTransaction?.buyerName} 宛て</p>
                </div>
                <StatusBadge label={selectedTransaction?.shipmentStatus ?? "発送準備"} />
              </div>
              <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <p>発送期限: {selectedTransaction ? formatDateTime(selectedTransaction.dueAt) : "未設定"}</p>
                <p>配送通知: 追跡番号と到着見込みをあわせて送信</p>
              </div>
            </div>

            {shippingError ? (
              <Alert variant="destructive">
                <CircleAlert className="size-4" />
                <AlertTitle>発送登録を完了できません</AlertTitle>
                <AlertDescription>{shippingError}</AlertDescription>
              </Alert>
            ) : null}

            {shippingSuccessMessage ? (
              <Alert>
                <PackageCheck className="size-4" />
                <AlertTitle>発送登録を受け付けました</AlertTitle>
                <AlertDescription>{shippingSuccessMessage}</AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="tracking-number">
                追跡番号
              </label>
              <Input
                id="tracking-number"
                value={trackingNumber}
                onChange={(event) => {
                  setTrackingNumber(event.target.value);
                  if (shippingError) {
                    setShippingError("");
                  }
                }}
                disabled={isSubmittingShipment || Boolean(shippingSuccessMessage)}
                aria-invalid={shippingError ? "true" : "false"}
                placeholder="例: JP-9901-4400"
              />
              <p className="text-xs text-muted-foreground">
                英字と数字を含む追跡番号を入力すると、購入者向け通知にそのまま反映されます。
              </p>
            </div>

            <div className="rounded-3xl border border-dashed border-border p-4">
              <p className="text-sm font-medium">発送前の確認</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>状態説明で案内した傷や付属品が、梱包前の写真と一致しているか確認する。</li>
                <li>補償条件と配送会社の選択が、高額取引の運用ルールと矛盾していないか見る。</li>
                <li>問い合わせ対応中の取引は、発送通知と一緒に回答内容も再送する。</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShippingDialog(false)}
              disabled={isSubmittingShipment}
            >
              キャンセル
            </Button>
            <Button
              onClick={() => void markShipped()}
              disabled={isSubmittingShipment || Boolean(shippingSuccessMessage)}
            >
              {shippingSuccessMessage
                ? "登録完了"
                : isSubmittingShipment
                  ? "発送情報を登録中..."
                  : "発送完了を登録"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
