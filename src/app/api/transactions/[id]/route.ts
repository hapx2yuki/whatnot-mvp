import { errorResponse, ok } from "@/lib/api";
import { deleteTransaction, getTransactionById, updateTransaction } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const transaction = getTransactionById(id);
  if (!transaction) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }
  return ok(transaction);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const updated = updateTransaction(id, await request.json());
  if (!updated) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }

  return ok(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteTransaction(id);
  if (!deleted) {
    return errorResponse("transaction_not_found", "取引情報が見つかりません。", 404);
  }

  return ok({ deleted });
}
