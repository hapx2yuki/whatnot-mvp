import { okList } from "@/lib/api";
import { getShippingTemplates } from "@/lib/store";

export async function GET() {
  const items = getShippingTemplates();
  return okList(items, items.length, 1, items.length);
}
