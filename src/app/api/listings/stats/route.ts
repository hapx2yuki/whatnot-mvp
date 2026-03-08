import { ok } from "@/lib/api";
import { buildListingsStats } from "@/lib/store";

export async function GET() {
  return ok(buildListingsStats());
}
