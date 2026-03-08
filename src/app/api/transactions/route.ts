import { filterSortPaginate, okList, parseCollectionQuery } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET(request: Request) {
  const store = getStore();
  const query = parseCollectionQuery(new URL(request.url).searchParams);
  const mapped = store.transactions.map((transaction) => {
    const buyer = store.buyers.find((item) => item.id === transaction.buyerId);
    const listing = store.listings.find((item) => item.id === transaction.listingId);

    return {
      ...transaction,
      buyerName: buyer?.name ?? "",
      listingTitle: listing?.title ?? "",
    };
  });

  const result = filterSortPaginate({
    items: mapped,
    query,
    searchableText: (item) => `${item.buyerName} ${item.listingTitle} ${item.id}`,
    filters: (item) => (query.status ? item.status === query.status : true),
  });

  return okList(result.items, result.total, query.page, query.perPage);
}
