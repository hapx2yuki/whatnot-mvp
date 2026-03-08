import { okList } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET() {
  const store = getStore();
  const items = store.liveSessions.filter((session) => session.status === "開始前");
  return okList(items, items.length, 1, items.length);
}
