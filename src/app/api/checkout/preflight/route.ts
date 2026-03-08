import { errorResponse, ok } from "@/lib/api";
import { buildCheckoutSummary } from "@/lib/store";
import { checkoutSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const parsed = checkoutSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_checkout", "購入内容を確認してください。");
  }

  const summary = buildCheckoutSummary(parsed.data.listingId, parsed.data.appraisalRequested);
  if (!summary) {
    return errorResponse("listing_not_found", "商品情報が見つかりません。", 404);
  }

  return ok(summary);
}
