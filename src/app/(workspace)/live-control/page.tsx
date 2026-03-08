import type { Metadata } from "next";

import { LiveControlScreen } from "@/components/screens/live-control-screen";

export const metadata: Metadata = {
  title: "ライブ配信管理",
};

export default function LiveControlPage() {
  return <LiveControlScreen />;
}
