export type SortOrder = "asc" | "desc";
export type ListingStatus = "公開中" | "下書き" | "審査待ち" | "保留";
export type LiveStatus = "開始前" | "配信中" | "終了";
export type OfferMode = "auction" | "fixed";
export type TransactionStatus =
  | "入金済み"
  | "発送準備"
  | "鑑定保留"
  | "発送済み"
  | "問い合わせ対応中"
  | "完了";
export type ShipmentStatus = "未着手" | "梱包中" | "発送済み";
export type AppraisalStatus = "未利用" | "申込済み" | "進行中" | "完了";
export type DisputeStatus = "なし" | "確認中" | "解決済み";
export type PriorityStatus = "高" | "中" | "低";
export type KycReviewStatus = "承認済み" | "審査中";

export interface Seller {
  id: string;
  name: string;
  shopName: string;
  trustBadge: string;
  shipmentSlaHours: number;
  avatarLabel: string;
  city: string;
  rating: number;
  followers: number;
  repeatBuyerRate: number;
  responseMinutes: number;
  verificationStatus: "本人確認済み" | "店舗確認済み";
}

export interface Buyer {
  id: string;
  name: string;
  city: string;
  purchaseCount: number;
}

export interface Listing {
  id: string;
  title: string;
  category: string;
  sellerId: string;
  conditionRank: "S" | "A" | "B" | "C";
  conditionSummary: string;
  priceYen: number;
  askPriceYen: number;
  floorPriceYen: number;
  watchers: number;
  shippingPolicy: string;
  status: ListingStatus;
  appraisalAvailable: boolean;
  featured: boolean;
  liveSessionId?: string;
  description: string;
  notes: string;
  imageLabels: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LiveSession {
  id: string;
  sellerId: string;
  title: string;
  featuredCategory: string;
  trustHighlight: string;
  startsAt: string;
  viewers: number;
  reservationCount: number;
  status: LiveStatus;
  featuredListingIds: string[];
  popularityScore: number;
  offerMode: OfferMode;
  responseTimeText: string;
  description: string;
}

export interface Transaction {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amountYen: number;
  status: TransactionStatus;
  shipmentStatus: ShipmentStatus;
  appraisalStatus: AppraisalStatus;
  disputeStatus: DisputeStatus;
  priority: PriorityStatus;
  inquiryCount: number;
  createdAt: string;
  updatedAt: string;
  dueAt: string;
  shipmentTrackingNumber?: string;
  note: string;
}

export interface Question {
  id: string;
  liveSessionId: string;
  buyerName: string;
  message: string;
  answered: boolean;
  createdAt: string;
}

export interface Bid {
  id: string;
  liveSessionId: string;
  bidderName: string;
  amountYen: number;
  createdAt: string;
}

export interface ShippingTemplate {
  id: string;
  name: string;
  carrier: string;
  leadTime: string;
  insuranceIncluded: boolean;
  note: string;
}

export interface NotificationSettings {
  email: boolean;
  line: boolean;
  push: boolean;
  startReminderMinutes: "10" | "30" | "60";
}

export interface ShippingSettings {
  defaultCarrier: string;
  standardLeadTime: string;
  appraisalDefault: boolean;
  packingMemo: string;
}

export interface AppSettings {
  notifications: NotificationSettings;
  shipping: ShippingSettings;
}

export interface Profile {
  displayName: string;
  storeName: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  avatarLabel: string;
  publicComment: string;
}

export interface KycStatus {
  status: KycReviewStatus;
  verifiedAt: string;
  nextStep: string;
  reviewNotes: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  eventType: string;
  target: string;
  at: string;
  nextAction: string;
}

export interface ChartPoint {
  label: string;
  gmvYen: number;
  conversionRate: number;
  completedTransactions: number;
}

export interface CategoryShare {
  name: string;
  amountYen: number;
  ratio: number;
}

export interface DashboardOverview {
  heroValueYen: number;
  heroDeltaPercent: number;
  kpis: Array<{
    id: string;
    label: string;
    value: string;
    deltaLabel: string;
    helper: string;
  }>;
  lineChart: ChartPoint[];
  categoryChart: CategoryShare[];
  activities: ActivityItem[];
}

export interface SellerMetrics {
  responseMinutes: number;
  repeatBuyerRate: number;
  appraisalUsageRate: number;
  shippingOnTimeRate: number;
}

export interface SellerSummary {
  id: string;
  name: string;
  trustBadge: string;
  followers: number;
  averageResponseMinutes: number;
  activeLiveCount: number;
}

export interface TrustSummary {
  sellerId: string;
  verificationStatus: string;
  shipmentSlaHours: number;
  appraisalSupport: boolean;
  responseTimeText: string;
}

export interface MarketContext {
  listingId: string;
  priceBand: string;
  recentSales: Array<{ label: string; amountYen: number }>;
  note: string;
}

export interface ApiMeta {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ApiMeta;
}

export interface ApiSingleResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export interface DemoStore {
  sellers: Seller[];
  buyers: Buyer[];
  listings: Listing[];
  liveSessions: LiveSession[];
  transactions: Transaction[];
  questions: Question[];
  bids: Bid[];
  shippingTemplates: ShippingTemplate[];
  settings: AppSettings;
  profile: Profile;
  kyc: KycStatus;
  activities: ActivityItem[];
  dashboardSeries: ChartPoint[];
}

export interface CollectionQuery {
  page: number;
  perPage: number;
  q: string;
  sortBy: string;
  order: SortOrder;
  status?: string;
  category?: string;
  priority?: string;
  liveSessionId?: string;
}
