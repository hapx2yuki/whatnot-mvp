import { addMinutes, differenceInCalendarDays } from "date-fns";

import { createDemoStore } from "@/lib/demo-data";
import type {
  AppSettings,
  Bid,
  DashboardOverview,
  DemoStore,
  Listing,
  LiveSession,
  MarketContext,
  Profile,
  Question,
  SellerMetrics,
  SellerSummary,
  Transaction,
  TrustSummary,
} from "@/lib/types";

declare global {
  var __koretoriDemoStore: DemoStore | undefined;
}

function cloneStore() {
  return structuredClone(createDemoStore());
}

export function getStore() {
  if (!global.__koretoriDemoStore) {
    global.__koretoriDemoStore = cloneStore();
  }

  return global.__koretoriDemoStore;
}

export function getListingById(id: string) {
  return getStore().listings.find((listing) => listing.id === id);
}

export function getLiveSessionById(id: string) {
  return getStore().liveSessions.find((session) => session.id === id);
}

export function getTransactionById(id: string) {
  return getStore().transactions.find((transaction) => transaction.id === id);
}

export function getSellerSummary(sellerId: string): SellerSummary | undefined {
  const store = getStore();
  const seller = store.sellers.find((item) => item.id === sellerId);

  if (!seller) {
    return undefined;
  }

  return {
    id: seller.id,
    name: seller.name,
    trustBadge: seller.trustBadge,
    followers: seller.followers,
    averageResponseMinutes: seller.responseMinutes,
    activeLiveCount: store.liveSessions.filter(
      (session) => session.sellerId === seller.id && session.status !== "終了"
    ).length,
  };
}

export function getTrustSummary(sellerId: string): TrustSummary | undefined {
  const seller = getStore().sellers.find((item) => item.id === sellerId);
  if (!seller) {
    return undefined;
  }

  return {
    sellerId,
    verificationStatus: seller.verificationStatus,
    shipmentSlaHours: seller.shipmentSlaHours,
    appraisalSupport: true,
    responseTimeText: `平均${seller.responseMinutes}分で返信`,
  };
}

export function getSellerMetrics(): SellerMetrics {
  const store = getStore();
  const seller = store.sellers[0];

  return {
    responseMinutes: seller.responseMinutes,
    repeatBuyerRate: seller.repeatBuyerRate,
    appraisalUsageRate: 34,
    shippingOnTimeRate: 96,
  };
}

export function getDashboardOverview(): DashboardOverview {
  const store = getStore();
  const heroValueYen = store.transactions
    .filter((transaction) => transaction.status !== "完了")
    .reduce((sum, transaction) => sum + transaction.amountYen, 0);

  const categoryTotals = store.listings.reduce<Record<string, number>>((acc, listing) => {
    acc[listing.category] = (acc[listing.category] ?? 0) + listing.priceYen;
    return acc;
  }, {});

  const categoryChart = Object.entries(categoryTotals)
    .map(([name, amountYen]) => ({
      name,
      amountYen,
      ratio: Math.round((amountYen / Object.values(categoryTotals).reduce((sum, item) => sum + item, 0)) * 100),
    }))
    .slice(0, 4);

  return {
    heroValueYen,
    heroDeltaPercent: 12,
    kpis: [
      { id: "conversion", label: "ライブ視聴から購入への転換率", value: "15.8%", deltaLabel: "前週比 +1.3pt", helper: "視聴予約導線が改善しています" },
      { id: "shipment", label: "平均発送開始時間", value: "18時間", deltaLabel: "前週比 -2時間", helper: "梱包テンプレートが安定しています" },
      { id: "appraisal", label: "鑑定オプション利用率", value: "34%", deltaLabel: "前週比 +4pt", helper: "高額帯で利用が伸びています" },
      { id: "repeat", label: "repeat buyer 比率", value: "46%", deltaLabel: "前週比 +3pt", helper: "フォロー導線の再訪が増えています" },
    ],
    lineChart: store.dashboardSeries,
    categoryChart,
    activities: store.activities,
  };
}

export function buildMarketContext(listingId: string): MarketContext | undefined {
  const listing = getListingById(listingId);
  if (!listing) {
    return undefined;
  }

  return {
    listingId,
    priceBand: `${listing.floorPriceYen.toLocaleString("ja-JP")}円 - ${listing.askPriceYen.toLocaleString("ja-JP")}円`,
    recentSales: [
      { label: "2日前", amountYen: listing.priceYen - 1800 },
      { label: "5日前", amountYen: listing.priceYen + 1200 },
      { label: "7日前", amountYen: listing.priceYen - 600 },
    ],
    note: "状態説明と配送条件を明示した seller の成約価格を基準にしています。",
  };
}

export function updateListing(id: string, partial: Partial<Listing>) {
  const store = getStore();
  const index = store.listings.findIndex((item) => item.id === id);
  if (index < 0) {
    return undefined;
  }

  const current = store.listings[index];
  const next: Listing = {
    ...current,
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  store.listings[index] = next;
  return next;
}

export function createListing(listing: Listing) {
  const store = getStore();
  store.listings.unshift(listing);
  return listing;
}

export function deleteListing(id: string) {
  const store = getStore();
  const index = store.listings.findIndex((item) => item.id === id);
  if (index < 0) {
    return false;
  }
  store.listings.splice(index, 1);
  return true;
}

export function updateLiveSession(id: string, partial: Partial<LiveSession>) {
  const store = getStore();
  const index = store.liveSessions.findIndex((item) => item.id === id);
  if (index < 0) {
    return undefined;
  }
  const next = {
    ...store.liveSessions[index],
    ...partial,
  };
  store.liveSessions[index] = next;
  return next;
}

export function addReservation(liveSessionId: string) {
  const liveSession = getLiveSessionById(liveSessionId);
  if (!liveSession) {
    return undefined;
  }

  liveSession.reservationCount += 1;
  return liveSession;
}

export function addQuestion(question: Question) {
  const store = getStore();
  store.questions.unshift(question);
  return question;
}

export function addBid(bid: Bid) {
  const store = getStore();
  store.bids.unshift(bid);
  return bid;
}

export function updateTransaction(id: string, partial: Partial<Transaction>) {
  const store = getStore();
  const index = store.transactions.findIndex((item) => item.id === id);
  if (index < 0) {
    return undefined;
  }

  const next = {
    ...store.transactions[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  store.transactions[index] = next;
  return next;
}

export function deleteTransaction(id: string) {
  const store = getStore();
  const index = store.transactions.findIndex((item) => item.id === id);
  if (index < 0) {
    return false;
  }

  store.transactions.splice(index, 1);
  return true;
}

export function getSettings() {
  return getStore().settings;
}

export function updateSettings(next: AppSettings) {
  const store = getStore();
  store.settings = next;
  return store.settings;
}

export function getProfile() {
  return getStore().profile;
}

export function updateProfile(next: Profile) {
  const store = getStore();
  store.profile = next;
  return store.profile;
}

export function getKyc() {
  return getStore().kyc;
}

export function setProfileAvatar(avatarLabel: string) {
  const store = getStore();
  store.profile.avatarLabel = avatarLabel;
  return store.profile;
}

export function getRecentTransactions() {
  return getStore().transactions.slice(0, 5);
}

export function buildTransactionsStats() {
  const store = getStore();
  return {
    totalAmountYen: store.transactions.reduce((sum, transaction) => sum + transaction.amountYen, 0),
    overdueCount: store.transactions.filter(
      (transaction) => differenceInCalendarDays(new Date(transaction.dueAt), new Date()) <= 0
    ).length,
    inquiryOpenCount: store.transactions.filter((transaction) => transaction.inquiryCount > 0).length,
  };
}

export function buildListingsStats() {
  const store = getStore();
  return {
    total: store.listings.length,
    active: store.listings.filter((listing) => listing.status === "公開中").length,
    pendingReview: store.listings.filter((listing) => listing.status === "審査待ち").length,
    averagePrice: Math.round(
      store.listings.reduce((sum, listing) => sum + listing.priceYen, 0) / store.listings.length
    ),
  };
}

export function buildLiveStats() {
  const store = getStore();
  return {
    total: store.liveSessions.length,
    liveNow: store.liveSessions.filter((session) => session.status === "配信中").length,
    upcoming: store.liveSessions.filter((session) => session.status === "開始前").length,
    reservations: store.liveSessions.reduce((sum, session) => sum + session.reservationCount, 0),
  };
}

export function getShippingTemplates() {
  return getStore().shippingTemplates;
}

export function createPresignToken(fileName: string) {
  return {
    uploadUrl: `/uploads/${fileName}`,
    expiresAt: addMinutes(new Date(), 30).toISOString(),
  };
}

export function buildCheckoutSummary(listingId: string, appraisalRequested: boolean) {
  const listing = getListingById(listingId);
  if (!listing) {
    return undefined;
  }

  const appraisalFee = appraisalRequested ? 3500 : 0;
  return {
    listingId,
    priceYen: listing.priceYen,
    appraisalFee,
    shippingFee: 880,
    totalYen: listing.priceYen + appraisalFee + 880,
    shippingStartsWithinHours: 24,
    returnPolicy: "商品説明と異なる重大な差異がある場合のみ対応します。",
  };
}

export function listQuestions(liveSessionId: string) {
  return getStore().questions.filter((question) => question.liveSessionId === liveSessionId);
}

export function listBids(liveSessionId: string) {
  return getStore().bids.filter((bid) => bid.liveSessionId === liveSessionId);
}
