"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ClipboardPen } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingArt } from "@/components/shared/listing-art";
import { PageHeader } from "@/components/shared/page-header";
import { FormSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { fetchJson } from "@/lib/fetcher";
import { formatYen } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import { listingSchema } from "@/lib/schemas";
import type { ApiSingleResponse } from "@/lib/types";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type ListingFormValues = z.infer<typeof listingSchema>;

const templateValues: ListingFormValues = {
  title: "ミライアイズ SAR",
  category: "ポケモンカード",
  conditionRank: "A",
  conditionSummary: "表面は良好で、裏面右下にごく小さな白欠けがあります。撮影済みの写真で確認できます。",
  priceYen: 32800,
  askPriceYen: 34800,
  floorPriceYen: 30000,
  shippingPolicy: "24時間以内発送、硬質ケースと防水袋で梱包",
  status: "公開中",
  appraisalAvailable: true,
  description: "ライブ配信では状態説明カードを使い、傷の位置と配送条件を順番に案内します。高額取引向けに購入前確認を必須にしています。",
  notes: "配信冒頭で傷位置を先に読み上げ、固定価格への切替条件も説明する。",
};

interface EditorListingPayload extends ListingFormValues {
  id: string;
}

export function ListingEditorScreen({ listingId }: { listingId?: string }) {
  const router = useRouter();
  const [showTemplateForm, setShowTemplateForm] = useState(Boolean(listingId));
  const [confirmOpen, setConfirmOpen] = useState(false);

  const request = useApiResource<ApiSingleResponse<EditorListingPayload>>(
    listingId ? `/api/listings/${listingId}` : "/api/listings/stats"
  );

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    mode: "onBlur",
    defaultValues: templateValues,
  });

  useEffect(() => {
    if (listingId && request.data) {
      const listing = request.data.data;
      form.reset({
        title: listing.title,
        category: listing.category,
        conditionRank: listing.conditionRank as ListingFormValues["conditionRank"],
        conditionSummary: listing.conditionSummary,
        priceYen: listing.priceYen,
        askPriceYen: listing.askPriceYen,
        floorPriceYen: listing.floorPriceYen,
        shippingPolicy: listing.shippingPolicy,
        status: listing.status as ListingFormValues["status"],
        appraisalAvailable: listing.appraisalAvailable,
        description: listing.description,
        notes: listing.notes,
      });
    }
  }, [form, listingId, request.data]);

  const watchedValues = useWatch({
    control: form.control,
  });
  const values = {
    ...templateValues,
    ...watchedValues,
  };
  const title = listingId ? "出品編集" : "出品作成";

  async function submit(valuesToSave: ListingFormValues) {
    try {
      const method = listingId ? "PUT" : "POST";
      const endpoint = listingId ? `/api/listings/${listingId}` : "/api/listings";
      await fetchJson(endpoint, {
        method,
        body: JSON.stringify(valuesToSave),
      });
      toast.success("出品情報を保存しました。");
      setConfirmOpen(false);
      router.push("/listings");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "保存に失敗しました。");
    }
  }

  if (listingId && request.isLoading) {
    return <FormSkeleton />;
  }

  if (listingId && request.error) {
    return (
      <ErrorState
        title="出品フォームを表示できません"
        description="保存に失敗しました。エラー項目を確認し、再度保存してください。"
        retryLabel="保存を再試行"
        onRetry={() => void request.refetch()}
      />
    );
  }

  if (!showTemplateForm) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={title}
          description="商品名、状態説明、価格、配送条件を揃えて公開できます。"
          actions={
            <Button variant="outline" onClick={() => router.push("/listings")}>
              出品一覧へ戻る
            </Button>
          }
        />
        <EmptyState
          icon={ClipboardPen}
          title="まだ入力が始まっていません"
          description="テンプレートに沿って状態、価格、配送条件を入力してください。"
          cta="テンプレートを読み込む"
          onAction={() => {
            form.reset(templateValues);
            setShowTemplateForm(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="商品名、状態説明、価格、配送条件を揃えて公開できます。"
        actions={
          <Button variant="outline" onClick={() => router.push("/listings")}>
            出品一覧へ戻る
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>出品フォーム</CardTitle>
            <CardDescription>必須項目を埋めると購入者向けの表示品質を確認できます。</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                className="space-y-5"
                onSubmit={form.handleSubmit(() => setConfirmOpen(true))}
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>商品名 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="商品名を入力してください" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>カテゴリ *</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) {
                              field.onChange(value);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="カテゴリを選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ポケモンカード">ポケモンカード</SelectItem>
                            <SelectItem value="ワンピースカード">ワンピースカード</SelectItem>
                            <SelectItem value="遊戯王">遊戯王</SelectItem>
                            <SelectItem value="未開封商品">未開封商品</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="conditionRank"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>状態ランク *</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) {
                              field.onChange(value);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="状態ランクを選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="S">S</SelectItem>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="conditionSummary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>状態説明 *</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-28" />
                      </FormControl>
                      <FormDescription>白欠け、擦れ、配送前に見せる箇所を具体的に記述します。</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-5 md:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="priceYen"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>販売価格 *</FormLabel>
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
                  <FormField
                    control={form.control}
                    name="askPriceYen"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>表示価格 *</FormLabel>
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
                  <FormField
                    control={form.control}
                    name="floorPriceYen"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>最低価格 *</FormLabel>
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
                </div>
                <FormField
                  control={form.control}
                  name="shippingPolicy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>配送条件 *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-5 md:grid-cols-[1fr_auto]">
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>公開状態 *</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) {
                              field.onChange(value);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="公開状態を選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="公開中">公開中</SelectItem>
                            <SelectItem value="審査待ち">審査待ち</SelectItem>
                            <SelectItem value="下書き">下書き</SelectItem>
                            <SelectItem value="保留">保留</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="appraisalAvailable"
                    render={({ field }) => (
                      <FormItem className="rounded-3xl border border-border bg-muted/30 p-4">
                        <FormLabel>鑑定オプション</FormLabel>
                        <div className="flex items-start gap-3">
                          <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                          <div className="text-sm text-muted-foreground">高額帯では利用可能にして購入者の不安を減らします。</div>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>購入者向け説明 *</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-28" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>運営メモ *</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-24" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-wrap gap-3">
                  <Button type="submit">公開内容を確認する</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      form.reset(templateValues);
                      toast.success("テンプレートを再適用しました。");
                    }}
                  >
                    テンプレートを再適用
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <CardTitle>公開プレビュー</CardTitle>
              <CardDescription>購入者向けにどの情報が見えるかを確認できます。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ListingArt category={values.category} label={values.title} className="h-56" />
              <div className="flex items-center justify-between">
                <StatusBadge label={values.status} />
                <span className="text-lg font-semibold">{formatYen(Number(values.priceYen))}</span>
              </div>
              <p className="text-sm text-muted-foreground">{values.conditionSummary}</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow duration-150">
            <CardHeader>
              <CardTitle>公開品質チェック</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">価格差分</span>
                <span className="font-medium">{formatYen(Number(values.askPriceYen) - Number(values.floorPriceYen))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">配送条件</span>
                <span className="font-medium">{values.shippingPolicy}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">鑑定オプション</span>
                <span className="font-medium">{values.appraisalAvailable ? "有効" : "無効"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>公開内容を確認する</AlertDialogTitle>
            <AlertDialogDescription>
              購入者に表示される価格、状態説明、配送条件を確認してから保存します。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 rounded-3xl border border-border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">商品名</span>
              <span className="font-medium">{values.title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">販売価格</span>
              <span className="font-medium">{formatYen(Number(values.priceYen))}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">公開状態</span>
              <StatusBadge label={values.status} />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={() => void submit(values)}>保存する</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
