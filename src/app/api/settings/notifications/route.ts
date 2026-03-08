import { errorResponse, ok } from "@/lib/api";
import { getSettings, updateSettings } from "@/lib/store";
import { notificationSettingsSchema } from "@/lib/schemas";

export async function PUT(request: Request) {
  const parsed = notificationSettingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_notifications", "通知設定を確認してください。");
  }

  const settings = getSettings();
  return ok(updateSettings({ ...settings, notifications: parsed.data }));
}
