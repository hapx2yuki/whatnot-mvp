"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { DetailSkeleton } from "@/components/shared/skeletons";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingArt } from "@/components/shared/listing-art";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { fetchJson } from "@/lib/fetcher";
import { formatDate, formatYen } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import type { ApiSingleResponse } from "@/lib/types";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Checkbox } from "@/components/ui/checkbox";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DetailPayload {
  id: string;
  title: string;
  category: string;
  conditionRank: string;
  conditionSummary: string;
  priceYen: number;
  shippingPolicy: string;
  status: string;
  appraisalAvailable: boolean;
  description: string;
  notes: string;
  imageLabels: string[];
  createdAt: string;
  updatedAt: string;
  seller: {
    id: string;
    name: string;
    trustBadge: string;
    avatarLabel: string;
  };
}

interface TrustSummaryPayload {
  sellerId: string;
  verificationStatus: string;
  shipmentSlaHours: number;
  appraisalSupport: boolean;
  responseTimeText: string;
}

interface MarketContextPayload {
  listingId: string;
  priceBand: string;
  recentSales: Array<{ label: string; amountYen: number }>;
  note: string;
}

interface CheckoutPayload {
  listingId: string;
  priceYen: number;
  appraisalFee: number;
  shippingFee: number;
  totalYen: number;
  shippingStartsWithinHours: number;
  returnPolicy: string;
}

export function ListingDetailScreen({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [appraisalRequested, setAppraisalRequested] = useState(false);

  const listingRequest = useApiResource<ApiSingleResponse<DetailPayload>>(`/api/listings/${listingId}`);
  const trustRequest = useApiResource<ApiSingleResponse<TrustSummaryPayload>>(
    listingRequest.data ? `/api/sellers/${listingRequest.data.data.seller.id}/trust-summary` : `/api/sellers/seller-01/trust-summary`
  );
  const marketRequest = useApiResource<ApiSingleResponse<MarketContextPayload>>(
    `/api/listings/${listingId}/market-context`
  );

  const isLoading = listingRequest.isLoading || trustRequest.isLoading || marketRequest.isLoading;
  const error = listingRequest.error || trustRequest.error || marketRequest.error;

  const checkoutSummary = useMemo<ApiSingleResponse<CheckoutPayload> | null>(() => null, []);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="商品詳細を表示できません"
        description="商品情報の取得に失敗しました。少し時間を置いて再試行してください。"
        retryLabel="商品情報を再取得"
        onRetry={() => {
          void listingRequest.refetch();
          void trustRequest.refetch();
          void marketRequest.refetch();
        }}
      />
    );
  }

  if (!listingRequest.data) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="商品情報が現在公開されていません"
        description="ライブ一覧に戻り、別の商品を確認してください。"
        cta="ライブ一覧へ戻る"
        onAction={() => router.push("/lives")}
      />
    );
  }

  const listing = listingRequest.data.data;
  const trust = trustRequest.data?.data;
  const market = marketRequest.data?.data;

  async function checkout() {
    try {
      const payload = await fetchJson<ApiSingleResponse<CheckoutPayload>>("/api/checkout/preflight", {
        method: "POST",
        body: JSON.stringify({
          listingId,
          appraisalRequested,
        }),
      });
      setConfirmOpen(false);
      toast.success("購入手続きが完了しました。");
      router.push("/transactions");
      return payload;
    } catch (checkoutError) {
      toast.error(checkoutError instanceof Error ? checkoutError.message : "購入に失敗しました。");
      return checkoutSummary;
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">ダッシュボード</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/listings">出品一覧</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{listing.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        title="商品詳細"
        description="状態説明、相場補助情報、配送条件を確認して購入判断できます。"
        actions={
          <Button variant="outline" onClick={() => router.push(`/listings/${listingId}/edit`)}>
            編集する
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <Card className="overflow-hidden hover:shadow-md transition-shadow duration-150">
            <CardContent className="pt-6">
              <Carousel className="mx-12">
                <CarouselContent>
                  {listing.imageLabels.map((imageLabel) => (
                    <CarouselItem key={imageLabel}>
                      <ListingArt category={listing.category} label={imageLabel} className="h-[420px]" />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </CardContent>
          </Card>

          <Tabs defaultValue="condition">
            <TabsList variant="line">
              <TabsTrigger value="condition">状態説明</TabsTrigger>
              <TabsTrigger value="market">価格履歴</TabsTrigger>
              <TabsTrigger value="policy">配送条件</TabsTrigger>
            </TabsList>
            <TabsContent value="condition" className="mt-4">
              <Card className="hover:shadow-md transition-shadow duration-150">
                <CardHeader>
                  <CardTitle>確認済みの条件</CardTitle>
                  <CardDescription>購入前の不安を減らすため、傷と配送条件を分けて確認できます。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-medium">状態ランク {listing.conditionRank}</p>
                    <p className="mt-2 text-muted-foreground">{listing.conditionSummary}</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-medium">運営メモ</p>
                    <p className="mt-2 text-muted-foreground">{listing.notes}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="market" className="mt-4">
              <Card className="hover:shadow-md transition-shadow duration-150">
                <CardHeader>
                  <CardTitle>相場の目安</CardTitle>
                  <CardDescription>{market?.note}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-medium">想定価格帯</p>
                    <p className="mt-2 text-muted-foreground">{market?.priceBand}</p>
                  </div>
                  <div className="space-y-2">
                    {market?.recentSales.map((sale) => (
                      <div key={sale.label} className="flex items-center justify-between rounded-2xl border border-border bg-background/80 p-3">
                        <span className="text-muted-foreground">{sale.label}</span>
                        <span className="font-medium">{formatYen(sale.amountYen)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="policy" className="mt-4">
              <Card className="hover:shadow-md transition-shadow duration-150">
                <CardHeader>
                  <CardTitle>配送と返品</CardTitle>
                  <CardDescription>購入前に配送開始の目安と返品条件を確認できます。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-medium">配送方針</p>
                    <p className="mt-2 text-muted-foreground">{listing.shippingPolicy}</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-medium">公開開始日</p>
                    <p className="mt-2 text-muted-foreground">{formatDate(listing.createdAt)}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <div className="flex items-center justify-between">
                <StatusBadge label={listing.status} />
                <Badge variant="secondary">{listing.category}</Badge>
              </div>
              <CardTitle className="text-3xl">{formatYen(listing.priceYen)}</CardTitle>
              <CardDescription>{listing.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <HoverCard>
                <HoverCardTrigger render={<Button variant="outline" className="w-full justify-between" />}>
                  seller の信頼条件を見る
                </HoverCardTrigger>
                <HoverCardContent className="w-80">
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">{listing.seller.name}</p>
                    <p className="text-muted-foreground">{listing.seller.trustBadge}</p>
                    <p className="text-muted-foreground">{trust?.responseTimeText}</p>
                  </div>
                </HoverCardContent>
              </HoverCard>
              <div className="space-y-3 rounded-3xl border border-border bg-muted/30 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">本人確認</span>
                  <StatusBadge label={trust?.verificationStatus ?? "本人確認済み"} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">発送開始</span>
                  <span className="font-medium">{trust?.shipmentSlaHours ?? 24}時間以内</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">鑑定オプション</span>
                  <span className="font-medium">{listing.appraisalAvailable ? "利用できます" : "利用できません"}</span>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-3xl border border-border bg-background/90 p-4 text-sm">
                <Checkbox
                  checked={appraisalRequested}
                  disabled={!listing.appraisalAvailable}
                  onCheckedChange={(checked) => setAppraisalRequested(checked === true)}
                />
                <div>
                  <p className="font-medium">鑑定サービスを利用する</p>
                  <p className="text-muted-foreground">高額帯のため、配送前に状態の再確認を行えます。</p>
                </div>
              </div>
              <div className="grid gap-2">
                <Button className="w-full" onClick={() => setConfirmOpen(true)}>
                  固定価格で購入する
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setConfirmOpen(true)}>
                  入札する
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>購入内容を確認する</AlertDialogTitle>
            <AlertDialogDescription>
              価格、配送予定、返品条件、鑑定有無、支払総額を確認して確定できます。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 rounded-3xl border border-border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">商品価格</span>
              <span className="font-medium">{formatYen(listing.priceYen)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">鑑定料金</span>
              <span className="font-medium">{appraisalRequested ? formatYen(3500) : formatYen(0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">配送予定</span>
              <span className="font-medium">{trust?.shipmentSlaHours ?? 24}時間以内に開始</span>
            </div>
            <div className="flex items-center justify-between border-t pt-3">
              <span className="font-medium">支払総額</span>
              <span className="text-base font-semibold">
                {formatYen(listing.priceYen + (appraisalRequested ? 3500 : 0) + 880)}
              </span>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={() => void checkout()}>購入を確定する</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
