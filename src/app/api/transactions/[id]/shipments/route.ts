import { errorResponse, ok } from "@/lib/api";
import { updateTransaction } from "@/lib/store";
import { shipmentUpdateSchema } from "@/lib/schemas";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = shipmentUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_shipment", "追跡番号を確認してください。");
  }

  const updated = updateTransaction(id, {
    ...parsed.data,
    status: "発送済み",
  });

  if (!updated) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }

  return ok({ updated: true });
}
