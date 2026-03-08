import { ok } from "@/lib/api";
import { getSellerMetrics } from "@/lib/store";

export async function GET() {
  return ok(getSellerMetrics());
}
