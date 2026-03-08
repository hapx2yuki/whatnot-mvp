import { NextResponse } from "next/server";

import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import type { ApiErrorResponse, ApiListResponse, ApiSingleResponse, CollectionQuery, SortOrder } from "@/lib/types";

export function ok<T>(data: T) {
  return NextResponse.json<ApiSingleResponse<T>>({ data });
}

export function okList<T>(data: T[], total: number, page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  return NextResponse.json<ApiListResponse<T>>({
    data,
    meta: {
      total,
      page,
      per_page: perPage,
      total_pages: totalPages,
    },
  });
}

export function errorResponse(code: string, message: string, status = 400) {
  return NextResponse.json<ApiErrorResponse>(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  );
}

export function parseCollectionQuery(searchParams: URLSearchParams): CollectionQuery {
  const page = Number(searchParams.get("page") ?? "1");
  const perPage = Number(searchParams.get("per_page") ?? String(DEFAULT_PAGE_SIZE));
  const q = searchParams.get("q") ?? "";
  const sortBy = searchParams.get("sort_by") ?? "updatedAt";
  const order = (searchParams.get("order") ?? "desc") as SortOrder;

  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    perPage:
      Number.isFinite(perPage) && perPage > 0 && perPage <= 100
        ? perPage
        : DEFAULT_PAGE_SIZE,
    q,
    sortBy,
    order: order === "asc" ? "asc" : "desc",
    status: searchParams.get("status") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    priority: searchParams.get("priority") ?? undefined,
    liveSessionId: searchParams.get("liveSessionId") ?? undefined,
  };
}

function compareValues(left: unknown, right: unknown) {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left ?? "").localeCompare(String(right ?? ""), "ja");
}

export function filterSortPaginate<T extends object>(options: {
  items: T[];
  query: CollectionQuery;
  searchableText: (item: T) => string;
  filters?: (item: T) => boolean;
}) {
  const filtered = options.items
    .filter((item) => {
      if (options.query.q.length > 0) {
        return options
          .searchableText(item)
          .toLocaleLowerCase("ja")
          .includes(options.query.q.toLocaleLowerCase("ja"));
      }

      return true;
    })
    .filter((item) => (options.filters ? options.filters(item) : true))
    .sort((left, right) => {
      const leftRecord = left as Record<string, unknown>;
      const rightRecord = right as Record<string, unknown>;
      const diff = compareValues(
        leftRecord[options.query.sortBy],
        rightRecord[options.query.sortBy]
      );
      return options.query.order === "asc" ? diff : -diff;
    });

  const start = (options.query.page - 1) * options.query.perPage;
  const end = start + options.query.perPage;

  return {
    total: filtered.length,
    items: filtered.slice(start, end),
  };
}
