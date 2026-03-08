import { ok } from "@/lib/api";
import { buildTransactionsStats } from "@/lib/store";

export async function GET() {
  return ok(buildTransactionsStats());
}
