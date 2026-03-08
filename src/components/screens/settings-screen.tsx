"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { FormSkeleton } from "@/components/shared/skeletons";
import { fetchJson } from "@/lib/fetcher";
import { useApiResource } from "@/hooks/use-api-resource";
import { settingsSchema } from "@/lib/schemas";
import type { ApiSingleResponse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type SettingsValues = z.infer<typeof settingsSchema>;

export function SettingsScreen() {
  const request = useApiResource<ApiSingleResponse<SettingsValues>>("/api/settings");
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      notifications: {
        email: true,
        line: true,
        push: false,
        startReminderMinutes: "10",
      },
      shipping: {
        defaultCarrier: "ヤマト運輸",
        standardLeadTime: "24時間以内",
        appraisalDefault: true,
        packingMemo: "",
      },
    },
  });

  useEffect(() => {
    if (request.data) {
      form.reset(request.data.data);
    }
  }, [form, request.data]);

  async function submit(values: SettingsValues) {
    try {
      await fetchJson("/api/settings", {
        method: "PUT",
        body: JSON.stringify(values),
      });
      toast.success("ライブ予約を保存しました。");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "設定の保存に失敗しました。");
    }
  }

  if (request.isLoading) {
    return <FormSkeleton />;
  }

  if (request.error) {
    return (
      <ErrorState
        title="設定を表示できません"
        description="設定データの取得に失敗しました。再読み込みしてください。"
        retryLabel="設定を再取得"
        onRetry={() => void request.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="設定"
        description="通知と配送の既定値を更新できます。"
        actions={<Button onClick={form.handleSubmit((values) => void submit(values))}>設定を保存</Button>}
      />

      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit((values) => void submit(values))}>
          <Tabs defaultValue="notifications">
            <TabsList variant="line">
              <TabsTrigger value="notifications">通知設定</TabsTrigger>
              <TabsTrigger value="shipping">配送設定</TabsTrigger>
            </TabsList>
            <TabsContent value="notifications" className="mt-4">
              <Card className="hover:shadow-md transition-shadow duration-150">
                <CardHeader>
                  <CardTitle>通知設定</CardTitle>
                  <CardDescription>ライブ開始前と buyer 対応の通知方法を設定します。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {(["email", "line", "push"] as const).map((fieldName) => (
                    <FormField
                      key={fieldName}
                      control={form.control}
                      name={`notifications.${fieldName}`}
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-3xl border border-border bg-muted/30 p-4">
                          <div>
                            <FormLabel>{fieldName === "email" ? "メール通知" : fieldName === "line" ? "LINE 通知" : "プッシュ通知"}</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  ))}
                  <FormField
                    control={form.control}
                    name="notifications.startReminderMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>開始前リマインド</FormLabel>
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
                              <SelectValue placeholder="通知タイミングを選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="10">開始10分前</SelectItem>
                            <SelectItem value="30">開始30分前</SelectItem>
                            <SelectItem value="60">開始60分前</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="shipping" className="mt-4">
              <Card className="hover:shadow-md transition-shadow duration-150">
                <CardHeader>
                  <CardTitle>配送設定</CardTitle>
                  <CardDescription>既定の配送会社、発送開始目安、梱包メモを管理できます。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <FormField
                    control={form.control}
                    name="shipping.defaultCarrier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>既定の配送会社</FormLabel>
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
                              <SelectValue placeholder="配送会社を選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ヤマト運輸">ヤマト運輸</SelectItem>
                            <SelectItem value="日本郵便">日本郵便</SelectItem>
                            <SelectItem value="佐川急便">佐川急便</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shipping.standardLeadTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>発送開始目安</FormLabel>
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
                              <SelectValue placeholder="発送開始目安を選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="24時間以内">24時間以内</SelectItem>
                            <SelectItem value="48時間以内">48時間以内</SelectItem>
                            <SelectItem value="72時間以内">72時間以内</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shipping.appraisalDefault"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-3xl border border-border bg-muted/30 p-4">
                        <FormLabel>高額商品で鑑定を既定で提案する</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shipping.packingMemo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>梱包メモ</FormLabel>
                        <FormControl>
                          <Textarea {...field} className="min-h-28" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </form>
      </Form>
    </div>
  );
}
