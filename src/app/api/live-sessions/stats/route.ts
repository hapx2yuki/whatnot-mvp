import { ok } from "@/lib/api";
import { buildLiveStats } from "@/lib/store";

export async function GET() {
  return ok(buildLiveStats());
}
