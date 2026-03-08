import { errorResponse, ok } from "@/lib/api";
import { getLiveSessionById, updateLiveSession } from "@/lib/store";
import { z } from "zod";

const offerModeSchema = z.object({
  offerMode: z.enum(["auction", "fixed"]),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!getLiveSessionById(id)) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  const parsed = offerModeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_offer_mode", "価格モードを確認してください。");
  }

  updateLiveSession(id, parsed.data);
  return ok({ updated: true });
}
