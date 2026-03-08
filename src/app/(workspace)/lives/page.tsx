import type { Metadata } from "next";

import { LiveListScreen } from "@/components/screens/live-list-screen";

export const metadata: Metadata = {
  title: "ライブ一覧",
};

export default function LiveListPage() {
  return <LiveListScreen />;
}
