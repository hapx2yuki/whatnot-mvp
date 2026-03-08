import { errorResponse, ok } from "@/lib/api";
import { addReservation, getLiveSessionById } from "@/lib/store";
import { reservationSchema } from "@/lib/schemas";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!getLiveSessionById(id)) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  const parsed = reservationSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_reservation", "予約設定を確認してください。");
  }

  const updated = addReservation(id);
  return ok({ notify: parsed.data.notify, reservationCount: updated?.reservationCount ?? 0 });
}
