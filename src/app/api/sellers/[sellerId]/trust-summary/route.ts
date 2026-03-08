import { errorResponse, ok } from "@/lib/api";
import { getTrustSummary } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sellerId: string }> }
) {
  const { sellerId } = await params;
  const summary = getTrustSummary(sellerId);
  if (!summary) {
    return errorResponse("seller_not_found", "trust 情報が見つかりません。", 404);
  }

  return ok(summary);
}
