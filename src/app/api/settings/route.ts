import { errorResponse, ok } from "@/lib/api";
import { getSettings, updateSettings } from "@/lib/store";
import { settingsSchema } from "@/lib/schemas";

export async function GET() {
  return ok(getSettings());
}

export async function PUT(request: Request) {
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_settings", "設定内容を確認してください。");
  }

  return ok(updateSettings(parsed.data));
}
