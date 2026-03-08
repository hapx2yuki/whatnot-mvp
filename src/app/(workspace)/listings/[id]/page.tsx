import type { Metadata } from "next";

import { ListingDetailScreen } from "@/components/screens/listing-detail-screen";

export const metadata: Metadata = {
  title: "商品詳細",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ListingDetailScreen listingId={id} />;
}
