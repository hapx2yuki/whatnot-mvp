import type { Metadata } from "next";

import { ListingEditorScreen } from "@/components/screens/listing-editor-screen";

export const metadata: Metadata = {
  title: "出品編集",
};

export default async function ListingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ListingEditorScreen listingId={id} />;
}
