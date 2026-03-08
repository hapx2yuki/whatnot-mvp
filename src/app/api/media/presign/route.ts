import { errorResponse, ok } from "@/lib/api";
import { createPresignToken } from "@/lib/store";
import { mediaPresignSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const parsed = mediaPresignSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_file_name", "ファイル名を確認してください。");
  }

  return ok(createPresignToken(parsed.data.fileName));
}
