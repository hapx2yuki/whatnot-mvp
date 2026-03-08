import type { Metadata } from "next";

import { AccountScreen } from "@/components/screens/account-screen";

export const metadata: Metadata = {
  title: "アカウント",
};

export default function AccountPage() {
  return <AccountScreen />;
}
