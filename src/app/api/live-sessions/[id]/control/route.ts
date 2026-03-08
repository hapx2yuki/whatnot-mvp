import { errorResponse, ok } from "@/lib/api";
import { getLiveSessionById, getListingById, updateLiveSession } from "@/lib/store";
import { liveControlSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const liveSession = getLiveSessionById(id);
  if (!liveSession) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  return ok({
    ...liveSession,
    featuredListings: liveSession.featuredListingIds
      .map((listingId) => getListingById(listingId))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        priceYen: item.priceYen,
      })),
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = liveControlSchema.safeParse(await request.json());

  if (!parsed.success) {
    return errorResponse("invalid_live_control", "配信状態の入力内容を確認してください。");
  }

  const updated = updateLiveSession(id, parsed.data);
  if (!updated) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  return ok({ updated: true });
}
