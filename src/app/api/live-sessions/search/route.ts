import { filterSortPaginate, okList, parseCollectionQuery } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET(request: Request) {
  const store = getStore();
  const query = parseCollectionQuery(new URL(request.url).searchParams);
  const result = filterSortPaginate({
    items: store.liveSessions,
    query,
    searchableText: (session) => `${session.title} ${session.featuredCategory} ${session.trustHighlight}`,
  });

  return okList(result.items, result.total, query.page, query.perPage);
}
