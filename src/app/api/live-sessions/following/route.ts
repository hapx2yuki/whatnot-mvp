import { okList } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET() {
  const store = getStore();
  const items = store.liveSessions.slice(0, 4);
  return okList(items, items.length, 1, items.length);
}
