export const APP_NAME = "コレトリライブ";
export const DEMO_BANNER_TEXT = "デモ版です - 実際のデータではありません";
export const DEBOUNCE_MS = 200;
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 24, 48, 50] as const;
export const APP_DESCRIPTION =
  "日本のトレーディングカード向けに、ライブ販売、在庫管理、取引対応をまとめて運営できる管理アプリです。";

export const SELLER_NAVIGATION = [
  { href: "/", label: "ダッシュボード" },
  { href: "/lives", label: "ライブ一覧" },
  { href: "/listings", label: "出品管理" },
  { href: "/transactions", label: "取引管理" },
  { href: "/live-control", label: "ライブ配信管理" },
  { href: "/settings", label: "設定" },
  { href: "/account", label: "アカウント" },
] as const;

export const STATUS_VARIANTS = {
  公開中: "default",
  下書き: "outline",
  審査待ち: "secondary",
  保留: "outline",
  入金済み: "secondary",
  発送準備: "default",
  鑑定保留: "outline",
  発送済み: "secondary",
  問い合わせ対応中: "destructive",
  完了: "success",
  開始前: "outline",
  配信中: "default",
  終了: "secondary",
  本人確認済み: "secondary",
  店舗確認済み: "secondary",
} as const;
