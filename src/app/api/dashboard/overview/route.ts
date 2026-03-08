import { ok } from "@/lib/api";
import { getDashboardOverview } from "@/lib/store";

export async function GET() {
  return ok(getDashboardOverview());
}
