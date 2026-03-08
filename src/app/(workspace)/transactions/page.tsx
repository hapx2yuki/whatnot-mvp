import type { Metadata } from "next";

import { TransactionsScreen } from "@/components/screens/transactions-screen";

export const metadata: Metadata = {
  title: "取引一覧",
};

export default function TransactionsPage() {
  return <TransactionsScreen />;
}
