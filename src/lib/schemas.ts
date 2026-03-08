import { z } from "zod";

export const listingSchema = z.object({
  title: z.string().min(3, "商品名を入力してください。"),
  category: z.string().min(1, "カテゴリを選択してください。"),
  conditionRank: z.enum(["S", "A", "B", "C"]),
  conditionSummary: z.string().min(10, "状態説明は10文字以上で入力してください。"),
  priceYen: z.number().int().min(1000, "販売価格は1,000円以上で入力してください。"),
  askPriceYen: z.number().int().min(1000, "表示価格を入力してください。"),
  floorPriceYen: z.number().int().min(1000, "最低価格を入力してください。"),
  shippingPolicy: z.string().min(8, "配送条件を入力してください。"),
  status: z.enum(["公開中", "下書き", "審査待ち", "保留"]),
  appraisalAvailable: z.boolean(),
  description: z.string().min(20, "説明文は20文字以上で入力してください。"),
  notes: z.string().min(10, "運営メモは10文字以上で入力してください。"),
});

export const shipmentUpdateSchema = z.object({
  shipmentStatus: z.enum(["未着手", "梱包中", "発送済み"]),
  shipmentTrackingNumber: z.string().min(5, "追跡番号を入力してください。"),
});

export const disputeUpdateSchema = z.object({
  disputeStatus: z.enum(["なし", "確認中", "解決済み"]),
  note: z.string().min(10, "対応内容を入力してください。"),
});

export const liveControlSchema = z.object({
  status: z.enum(["開始前", "配信中", "終了"]),
  offerMode: z.enum(["auction", "fixed"]),
});

export const questionSchema = z.object({
  buyerName: z.string().min(2, "質問者名を入力してください。"),
  message: z.string().min(5, "質問内容を入力してください。"),
});

export const bidSchema = z.object({
  bidderName: z.string().min(2, "入札者名を入力してください。"),
  amountYen: z.number().int().min(1000, "入札額を入力してください。"),
});

export const reservationSchema = z.object({
  notify: z.boolean().default(true),
});

export const checkoutSchema = z.object({
  listingId: z.string().min(1),
  appraisalRequested: z.boolean(),
});

export const settingsSchema = z.object({
  notifications: z.object({
    email: z.boolean(),
    line: z.boolean(),
    push: z.boolean(),
    startReminderMinutes: z.enum(["10", "30", "60"]),
  }),
  shipping: z.object({
    defaultCarrier: z.string().min(1, "配送会社を選択してください。"),
    standardLeadTime: z.string().min(1, "発送開始目安を選択してください。"),
    appraisalDefault: z.boolean(),
    packingMemo: z.string().min(10, "梱包メモを入力してください。"),
  }),
});

export const notificationSettingsSchema = settingsSchema.shape.notifications;
export const shippingSettingsSchema = settingsSchema.shape.shipping;

export const profileSchema = z.object({
  displayName: z.string().min(2, "表示名を入力してください。"),
  storeName: z.string().min(2, "店舗名を入力してください。"),
  bio: z.string().min(20, "プロフィールは20文字以上で入力してください。"),
  location: z.string().min(2, "所在地を入力してください。"),
  email: z.email("メールアドレスの形式を確認してください。"),
  phone: z.string().regex(/^\d{2,4}-\d{2,4}-\d{4}$/, "電話番号の形式を確認してください。"),
  avatarLabel: z.string().min(1, "アバター文字を入力してください。"),
  publicComment: z.string().min(10, "公開コメントを入力してください。"),
});

export const avatarSchema = z.object({
  avatarLabel: z.string().min(1, "アバター文字を入力してください。"),
});

export const mediaPresignSchema = z.object({
  fileName: z.string().min(3, "ファイル名を入力してください。"),
});
