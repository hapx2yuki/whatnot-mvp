import type { Metadata } from "next";

import { ListingsScreen } from "@/components/screens/listings-screen";

export const metadata: Metadata = {
  title: "出品一覧",
};

export default function ListingsPage() {
  return <ListingsScreen />;
}
