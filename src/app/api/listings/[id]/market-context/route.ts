import { errorResponse, ok } from "@/lib/api";
import { buildMarketContext } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const context = buildMarketContext(id);
  if (!context) {
    return errorResponse("listing_not_found", "価格履歴が見つかりません。", 404);
  }

  return ok(context);
}
