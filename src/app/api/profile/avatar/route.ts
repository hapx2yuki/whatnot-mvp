import { errorResponse, ok } from "@/lib/api";
import { setProfileAvatar } from "@/lib/store";
import { avatarSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const parsed = avatarSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_avatar", "アバター文字を確認してください。");
  }

  return ok(setProfileAvatar(parsed.data.avatarLabel));
}
