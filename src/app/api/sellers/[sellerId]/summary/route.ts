import { errorResponse, ok } from "@/lib/api";
import { getSellerSummary } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sellerId: string }> }
) {
  const { sellerId } = await params;
  const summary = getSellerSummary(sellerId);
  if (!summary) {
    return errorResponse("seller_not_found", "seller 情報が見つかりません。", 404);
  }

  return ok(summary);
}
