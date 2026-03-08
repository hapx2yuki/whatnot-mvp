import type { Metadata } from "next";

import { ListingEditorScreen } from "@/components/screens/listing-editor-screen";

export const metadata: Metadata = {
  title: "出品作成",
};

export default function ListingEditorPage() {
  return <ListingEditorScreen />;
}
