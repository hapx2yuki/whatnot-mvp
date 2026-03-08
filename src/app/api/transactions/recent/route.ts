import { okList } from "@/lib/api";
import { getRecentTransactions } from "@/lib/store";

export async function GET() {
  const items = getRecentTransactions();
  return okList(items, items.length, 1, items.length);
}
