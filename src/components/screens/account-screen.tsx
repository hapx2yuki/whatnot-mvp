"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { FormSkeleton } from "@/components/shared/skeletons";
import { fetchJson } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/format";
import { useApiResource } from "@/hooks/use-api-resource";
import { avatarSchema, profileSchema } from "@/lib/schemas";
import type { ApiSingleResponse, KycStatus } from "@/lib/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProfileValues = z.infer<typeof profileSchema>;
type AvatarValues = z.infer<typeof avatarSchema>;

export function AccountScreen() {
  const profileRequest = useApiResource<ApiSingleResponse<ProfileValues>>("/api/profile");
  const kycRequest = useApiResource<ApiSingleResponse<KycStatus>>("/api/kyc/status");
  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: "",
      storeName: "",
      bio: "",
      location: "",
      email: "",
      phone: "",
      avatarLabel: "",
      publicComment: "",
    },
  });
  const avatarForm = useForm<AvatarValues>({
    resolver: zodResolver(avatarSchema),
    defaultValues: {
      avatarLabel: "蔵",
    },
  });

  useEffect(() => {
    if (profileRequest.data) {
      profileForm.reset(profileRequest.data.data);
      avatarForm.reset({ avatarLabel: profileRequest.data.data.avatarLabel });
    }
  }, [avatarForm, profileForm, profileRequest.data]);

  const avatarLabel = useWatch({
    control: avatarForm.control,
    name: "avatarLabel",
  });

  const isLoading = profileRequest.isLoading || kycRequest.isLoading;
  const error = profileRequest.error || kycRequest.error;

  async function saveProfile(values: ProfileValues) {
    try {
      await fetchJson("/api/profile", {
        method: "PUT",
        body: JSON.stringify(values),
      });
      toast.success("出品情報を保存しました。");
      void profileRequest.refetch();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "プロフィールの保存に失敗しました。");
    }
  }

  async function saveAvatar(values: AvatarValues) {
    try {
      await fetchJson("/api/profile/avatar", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success("ライブ予約を保存しました。");
      void profileRequest.refetch();
    } catch (avatarError) {
      toast.error(avatarError instanceof Error ? avatarError.message : "アバター更新に失敗しました。");
    }
  }

  if (isLoading) {
    return <FormSkeleton />;
  }

  if (error || !kycRequest.data) {
    return (
      <ErrorState
        title="アカウント情報を表示できません"
        description="プロフィール情報の取得に失敗しました。再読み込みしてください。"
        retryLabel="再取得"
        onRetry={() => {
          void profileRequest.refetch();
          void kycRequest.refetch();
        }}
      />
    );
  }

  const kyc = kycRequest.data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="アカウント"
        description="本人確認の状態と公開プロフィールを更新できます。"
      />

      <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>本人確認</CardTitle>
            <CardDescription>高額取引向けの trust 条件を buyer に伝えるための情報です。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 rounded-3xl border border-border bg-muted/30 p-4">
              <Avatar className="size-16">
                <AvatarFallback className="text-xl">{avatarLabel}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{profileRequest.data?.data.storeName}</p>
                <p className="text-sm text-muted-foreground">{kyc.status}</p>
              </div>
            </div>
            <div className="space-y-3 rounded-3xl border border-border bg-background/80 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">確認完了日時</span>
                <span className="font-medium">{formatDateTime(kyc.verifiedAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">次の対応</span>
                <span className="font-medium">{kyc.nextStep}</span>
              </div>
              <p className="text-muted-foreground">{kyc.reviewNotes}</p>
            </div>

            <Form {...avatarForm}>
              <form className="space-y-3" onSubmit={avatarForm.handleSubmit((values) => void saveAvatar(values))}>
                <FormField
                  control={avatarForm.control}
                  name="avatarLabel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>アバター文字</FormLabel>
                      <FormControl>
                        <Input {...field} maxLength={2} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" variant="outline">アバターを更新</Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-150">
          <CardHeader>
            <CardTitle>公開プロフィール</CardTitle>
            <CardDescription>seller 名、紹介文、連絡先、公開コメントを編集できます。</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form className="space-y-5" onSubmit={profileForm.handleSubmit((values) => void saveProfile(values))}>
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={profileForm.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>表示名</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={profileForm.control}
                    name="storeName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>店舗名</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={profileForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>メールアドレス</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={profileForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>電話番号</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={profileForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>所在地</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>プロフィール</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-24" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="publicComment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>公開コメント</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-24" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">プロフィールを保存</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
