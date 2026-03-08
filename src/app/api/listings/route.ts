import { errorResponse, filterSortPaginate, ok, okList, parseCollectionQuery } from "@/lib/api";
import { createListing, getStore } from "@/lib/store";
import { listingSchema } from "@/lib/schemas";

export async function GET(request: Request) {
  const store = getStore();
  const query = parseCollectionQuery(new URL(request.url).searchParams);

  const mapped = store.listings.map((listing) => ({
    ...listing,
  }));

  const result = filterSortPaginate({
    items: mapped,
    query,
    searchableText: (item) => `${item.title} ${item.conditionSummary} ${item.notes}`,
    filters: (item) => {
      const matchesStatus = query.status ? item.status === query.status : true;
      const matchesCategory = query.category ? item.category === query.category : true;
      return matchesStatus && matchesCategory;
    },
  });

  return okList(result.items, result.total, query.page, query.perPage);
}

export async function POST(request: Request) {
  const parsed = listingSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("invalid_listing", "入力内容を確認してください。");
  }

  const listing = createListing({
    id: `listing-${Date.now()}`,
    ...parsed.data,
    sellerId: "seller-01",
    watchers: 0,
    featured: false,
    imageLabels: ["正面", "裏面", "角の状態"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return ok(listing);
}
