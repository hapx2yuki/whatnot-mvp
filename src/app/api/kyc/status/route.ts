import { ok } from "@/lib/api";
import { getKyc } from "@/lib/store";

export async function GET() {
  return ok(getKyc());
}
