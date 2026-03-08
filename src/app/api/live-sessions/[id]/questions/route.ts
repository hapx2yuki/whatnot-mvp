import { errorResponse, ok, okList } from "@/lib/api";
import { addQuestion, getLiveSessionById, listQuestions } from "@/lib/store";
import { questionSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!getLiveSessionById(id)) {
    return errorResponse("live_session_not_found", "配信情報が見つかりません。", 404);
  }

  const items = listQuestions(id);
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

  const parsed = questionSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_question", "質問内容を確認してください。");
  }

  return ok(
    addQuestion({
      id: `question-${Date.now()}`,
      liveSessionId: id,
      buyerName: parsed.data.buyerName,
      message: parsed.data.message,
      answered: true,
      createdAt: new Date().toISOString(),
    })
  );
}
