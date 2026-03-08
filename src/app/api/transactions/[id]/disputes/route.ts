import { errorResponse, ok } from "@/lib/api";
import { getTransactionById, updateTransaction } from "@/lib/store";
import { disputeUpdateSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const transaction = getTransactionById(id);
  if (!transaction) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }

  return ok({
    disputeStatus: transaction.disputeStatus,
    note: transaction.note,
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = disputeUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_dispute", "対応内容を確認してください。");
  }

  const updated = updateTransaction(id, parsed.data);
  if (!updated) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }

  return ok({ updated: true });
}
