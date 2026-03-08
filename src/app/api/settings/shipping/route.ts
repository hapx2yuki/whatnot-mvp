import { errorResponse, ok } from "@/lib/api";
import { getSettings, updateSettings } from "@/lib/store";
import { shippingSettingsSchema } from "@/lib/schemas";

export async function PUT(request: Request) {
  const parsed = shippingSettingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_shipping_settings", "配送設定を確認してください。");
  }

  const settings = getSettings();
  return ok(updateSettings({ ...settings, shipping: parsed.data }));
}
