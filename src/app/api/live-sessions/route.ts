import { filterSortPaginate, okList, parseCollectionQuery } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET(request: Request) {
  const store = getStore();
  const query = parseCollectionQuery(new URL(request.url).searchParams);

  const mapped = store.liveSessions.map((session) => {
    const seller = store.sellers.find((item) => item.id === session.sellerId);

    return {
      id: session.id,
      title: session.title,
      featuredCategory: session.featuredCategory,
      trustHighlight: session.trustHighlight,
      startsAt: session.startsAt,
      viewers: session.viewers,
      reservationCount: session.reservationCount,
      status: session.status,
      offerMode: session.offerMode,
      popularityScore: session.popularityScore,
      seller: {
        id: seller?.id ?? "",
        name: seller?.name ?? "",
        avatarLabel: seller?.avatarLabel ?? "配",
        trustBadge: seller?.trustBadge ?? "",
      },
    };
  });

  const result = filterSortPaginate({
    items: mapped,
    query,
    searchableText: (item) => `${item.title} ${item.seller.name} ${item.featuredCategory}`,
    filters: (item) => {
      const matchesStatus = query.status ? item.status === query.status : true;
      const matchesCategory = query.category ? item.featuredCategory === query.category : true;
      return matchesStatus && matchesCategory;
    },
  });

  return okList(result.items, result.total, query.page, query.perPage);
}
