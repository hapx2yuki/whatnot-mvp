import { errorResponse, ok } from "@/lib/api";
import { deleteListing, getListingById, getStore, updateListing } from "@/lib/store";
import { listingSchema } from "@/lib/schemas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const listing = getListingById(id);
  if (!listing) {
    return errorResponse("listing_not_found", "商品情報が見つかりません。", 404);
  }

  const seller = getStore().sellers.find((item) => item.id === listing.sellerId);

  return ok({
    ...listing,
    seller: {
      id: seller?.id ?? "",
      name: seller?.name ?? "",
      trustBadge: seller?.trustBadge ?? "",
      avatarLabel: seller?.avatarLabel ?? "配",
    },
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const raw = (await request.json()) as Record<string, unknown>;

  if ("title" in raw) {
    const parsed = listingSchema.safeParse(raw);
    if (!parsed.success) {
      return errorResponse("invalid_listing", "入力内容を確認してください。");
    }

    const updated = updateListing(id, parsed.data);
    if (!updated) {
      return errorResponse("listing_not_found", "商品情報が見つかりません。", 404);
    }
    return ok(updated);
  }

  const updated = updateListing(id, raw);
  if (!updated) {
    return errorResponse("listing_not_found", "商品情報が見つかりません。", 404);
  }

  return ok(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteListing(id);
  if (!deleted) {
    return errorResponse("listing_not_found", "商品情報が見つかりません。", 404);
  }

  return ok({ deleted });
}
