import { errorResponse, ok } from "@/lib/api";
import { getProfile, updateProfile } from "@/lib/store";
import { profileSchema } from "@/lib/schemas";

export async function GET() {
  return ok(getProfile());
}

export async function PUT(request: Request) {
  const parsed = profileSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_profile", "プロフィール内容を確認してください。");
  }

  return ok(updateProfile(parsed.data));
}
