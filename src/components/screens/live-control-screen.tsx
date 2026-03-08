"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Video } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingArt } from "@/components/shared/listing-art";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { fetchJson } from "@/lib/fetcher";
import { formatDateTime, formatYen } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import { bidSchema, liveControlSchema, questionSchema } from "@/lib/schemas";
import type { ApiListResponse, ApiSingleResponse } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const currentLiveSessionId = "live-06";
type LiveControlValues = z.infer<typeof liveControlSchema>;
type QuestionValues = z.infer<typeof questionSchema>;
type BidValues = z.infer<typeof bidSchema>;

interface LiveControlPayload {
  id: string;
  title: string;
  featuredCategory: string;
  trustHighlight: string;
  status: "開始前" | "配信中" | "終了";
  offerMode: "auction" | "fixed";
  startsAt: string;
  viewers: number;
  featuredListings: Array<{ id: string; title: string; category: string; priceYen: number }>;
}

interface QuestionPayload {
  id: string;
  buyerName: string;
  message: string;
  answered: boolean;
  createdAt: string;
}

interface BidPayload {
  id: string;
  bidderName: string;
  amountYen: number;
  createdAt: string;
}

export function LiveControlScreen() {
  const [modeDialogOpen, setModeDialogOpen] = useState(false);
  const controlRequest =
    useApiResource<ApiSingleResponse<LiveControlPayload>>(`/api/live-sessions/${currentLiveSessionId}/control`);
  const questionsRequest =
    useApiResource<ApiListResponse<QuestionPayload>>(`/api/live-sessions/${currentLiveSessionId}/questions`);
  const bidsRequest =
    useApiResource<ApiListResponse<BidPayload>>(`/api/live-sessions/${currentLiveSessionId}/bids`);

  const modeForm = useForm<LiveControlValues>({
    resolver: zodResolver(liveControlSchema),
    defaultValues: {
      status: "配信中",
      offerMode: "auction",
    },
  });

  const questionForm = useForm<QuestionValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      buyerName: "運営チーム",
      message: "",
    },
  });

  const bidForm = useForm<BidValues>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      bidderName: "運営チーム",
      amountYen: 24000,
    },
  });

  const isLoading =
    controlRequest.isLoading || questionsRequest.isLoading || bidsRequest.isLoading;
  const error =
    controlRequest.error || questionsRequest.error || bidsRequest.error;

  async function saveMode(values: LiveControlValues) {
    try {
      await fetchJson(`/api/live-sessions/${currentLiveSessionId}/control`, {
        method: "PUT",
        body: JSON.stringify(values),
      });
      setModeDialogOpen(false);
      toast.success("ライブ予約を保存しました。");
      void controlRequest.refetch();
    } catch (modeError) {
      toast.error(modeError instanceof Error ? modeError.message : "配信設定に失敗しました。");
    }
  }

  async function replyQuestion(values: QuestionValues) {
    try {
      await fetchJson(`/api/live-sessions/${currentLiveSessionId}/questions`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      questionForm.reset({ buyerName: "運営チーム", message: "" });
      toast.success("質問へ返信しました。");
      void questionsRequest.refetch();
    } catch (questionError) {
      toast.error(questionError instanceof Error ? questionError.message : "返信に失敗しました。");
    }
  }

  async function addBid(values: BidValues) {
    try {
      await fetchJson(`/api/live-sessions/${currentLiveSessionId}/bids`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      bidForm.reset({ bidderName: "運営チーム", amountYen: values.amountYen + 1000 });
      toast.success("ライブ予約を保存しました。");
      void bidsRequest.refetch();
    } catch (bidError) {
      toast.error(bidError instanceof Error ? bidError.message : "入札登録に失敗しました。");
    }
  }

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="ライブ配信管理を表示できません"
        description="配信接続が不安定です。再接続するか、固定価格販売へ切り替えてください。"
        retryLabel="再接続する"
        onRetry={() => {
          void controlRequest.refetch();
          void questionsRequest.refetch();
          void bidsRequest.refetch();
        }}
      />
    );
  }

  if (!controlRequest.data || controlRequest.data.data.featuredListings.length === 0) {
    return (
      <EmptyState
        icon={Video}
        title="ライブに割り当てられた商品がありません"
        description="出品一覧から商品を追加して配信準備を完了してください。"
        cta="出品一覧を開く"
        onAction={() => (window.location.href = "/listings")}
      />
    );
  }

  const live = controlRequest.data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="ライブ配信管理"
        description="配信進行、質問対応、価格操作を同じ画面で進められます。"
        actions={
          <>
            <Button variant="outline" onClick={() => setModeDialogOpen(true)}>
              固定価格へ切り替える
            </Button>
            <Button onClick={() => setModeDialogOpen(true)}>配信状態を更新</Button>
          </>
        }
      />

      <Alert className="rounded-3xl border-amber-300 bg-amber-50 text-amber-900">
        <AlertTitle>本日中に発送が必要です</AlertTitle>
        <AlertDescription>高額取引の buyer へは、終了直後に追跡番号の見込みを案内してください。</AlertDescription>
      </Alert>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr_0.9fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>次の商品キュー</CardTitle>
            <CardDescription>配信中に次へ回す候補を先に確認できます。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {live.featuredListings.map((listing) => (
              <div key={listing.id} className="space-y-3 rounded-3xl border border-border bg-background/90 p-4">
                <ListingArt category={listing.category} label={listing.title} className="h-32" />
                <div className="flex items-center justify-between">
                  <p className="font-medium">{listing.title}</p>
                  <span className="font-semibold">{formatYen(listing.priceYen)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{live.title}</CardTitle>
                <StatusBadge label={live.status} />
              </div>
              <CardDescription>{live.trustHighlight}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">視聴中</p>
                <p className="mt-2 text-2xl font-semibold">{live.viewers}人</p>
              </div>
              <div className="rounded-3xl border border-border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">開始時刻</p>
                <p className="mt-2 font-semibold">{formatDateTime(live.startsAt)}</p>
              </div>
              <div className="rounded-3xl border border-border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">価格モード</p>
                <p className="mt-2 font-semibold">{live.offerMode === "auction" ? "オークション" : "固定価格"}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <CardTitle>質問ログ</CardTitle>
              <CardDescription>回答が必要な質問を上から順に処理できます。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {questionsRequest.data?.data.map((question) => (
                    <div key={question.id} className="rounded-2xl border border-border bg-background/80 p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{question.buyerName}</p>
                        <span className="text-xs text-muted-foreground">{formatDateTime(question.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{question.message}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Form {...questionForm}>
                <form className="space-y-3" onSubmit={questionForm.handleSubmit((values) => void replyQuestion(values))}>
                  <FormField
                    control={questionForm.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>返信内容</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="buyer へ伝える内容を入力" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit">返信する</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>入札と価格操作</CardTitle>
            <CardDescription>現在価格と次の切替アクションを確認できます。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="bids">
              <TabsList variant="line">
                <TabsTrigger value="bids">入札履歴</TabsTrigger>
                <TabsTrigger value="mode">価格操作</TabsTrigger>
              </TabsList>
              <TabsContent value="bids" className="mt-4 space-y-3">
                {bidsRequest.data?.data.map((bid) => (
                  <div key={bid.id} className="flex items-center justify-between rounded-2xl border border-border bg-background/80 p-3">
                    <div>
                      <p className="font-medium">{bid.bidderName}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(bid.createdAt)}</p>
                    </div>
                    <span className="font-semibold">{formatYen(bid.amountYen)}</span>
                  </div>
                ))}
                <Form {...bidForm}>
                  <form className="space-y-3" onSubmit={bidForm.handleSubmit((values) => void addBid(values))}>
                    <FormField
                      control={bidForm.control}
                      name="amountYen"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>固定価格の候補</FormLabel>
                          <FormControl>
                            <Input
                              value={String(field.value)}
                              inputMode="numeric"
                              onChange={(event) => field.onChange(Number(event.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" variant="outline">価格候補を登録</Button>
                  </form>
                </Form>
              </TabsContent>
              <TabsContent value="mode" className="mt-4 space-y-3 text-sm">
                <div className="rounded-2xl border border-border bg-muted/30 p-4">
                  <p className="font-medium">現在の進行状態</p>
                  <p className="mt-2 text-muted-foreground">接続状態と配信モードを維持しながら、固定価格への切替タイミングを管理します。</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Dialog open={modeDialogOpen} onOpenChange={setModeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>配信状態を更新する</DialogTitle>
            <DialogDescription>ライブ開始、固定価格切替、終了操作をここから行います。</DialogDescription>
          </DialogHeader>
          <Form {...modeForm}>
            <form className="space-y-4" onSubmit={modeForm.handleSubmit((values) => void saveMode(values))}>
              <FormField
                control={modeForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>配信状態</FormLabel>
                    <div className="grid grid-cols-3 gap-2">
                      {(["開始前", "配信中", "終了"] as const).map((status) => (
                        <Button
                          key={status}
                          type="button"
                          variant={field.value === status ? "default" : "outline"}
                          onClick={() => field.onChange(status)}
                        >
                          {status}
                        </Button>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={modeForm.control}
                name="offerMode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>価格モード</FormLabel>
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" variant={field.value === "auction" ? "default" : "outline"} onClick={() => field.onChange("auction")}>
                        オークション
                      </Button>
                      <Button type="button" variant={field.value === "fixed" ? "default" : "outline"} onClick={() => field.onChange("fixed")}>
                        固定価格
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setModeDialogOpen(false)}>
                  キャンセル
                </Button>
                <Button type="submit">更新する</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
