import { errorResponse, ok, okList } from "@/lib/api";
import { addBid, getLiveSessionById, listBids } from "@/lib/store";
import { bidSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!getLiveSessionById(id)) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  const items = listBids(id);
  return okList(items, items.length, 1, items.length);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!getLiveSessionById(id)) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  const parsed = bidSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_bid", "入札額を確認してください。");
  }

  return ok(
    addBid({
      id: `bid-${Date.now()}`,
      liveSessionId: id,
      bidderName: parsed.data.bidderName,
      amountYen: parsed.data.amountYen,
      createdAt: new Date().toISOString(),
    })
  );
}
