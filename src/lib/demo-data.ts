import type {
  ActivityItem,
  AppSettings,
  Bid,
  Buyer,
  ChartPoint,
  DemoStore,
  KycStatus,
  Listing,
  LiveSession,
  Profile,
  Question,
  Seller,
  ShippingTemplate,
  Transaction,
} from "@/lib/types";

const sellers: Seller[] = [
  { id: "seller-01", name: "カード蔵 東京店", shopName: "カード蔵 東京店", trustBadge: "本人確認済み / 高評価発送", shipmentSlaHours: 24, avatarLabel: "蔵", city: "東京都渋谷区", rating: 4.9, followers: 1820, repeatBuyerRate: 46, responseMinutes: 18, verificationStatus: "本人確認済み" },
  { id: "seller-02", name: "蒼月トレカ", shopName: "蒼月トレカ", trustBadge: "本人確認済み / 鑑定対応", shipmentSlaHours: 48, avatarLabel: "蒼", city: "大阪府大阪市", rating: 4.8, followers: 1350, repeatBuyerRate: 38, responseMinutes: 24, verificationStatus: "本人確認済み" },
  { id: "seller-03", name: "銀河カード市場", shopName: "銀河カード市場", trustBadge: "店舗確認済み / 高評価梱包", shipmentSlaHours: 24, avatarLabel: "銀", city: "愛知県名古屋市", rating: 4.8, followers: 2210, repeatBuyerRate: 42, responseMinutes: 16, verificationStatus: "店舗確認済み" },
  { id: "seller-04", name: "赤羽コレクト", shopName: "赤羽コレクト", trustBadge: "本人確認済み / 応答迅速", shipmentSlaHours: 24, avatarLabel: "赤", city: "東京都北区", rating: 4.7, followers: 990, repeatBuyerRate: 35, responseMinutes: 12, verificationStatus: "本人確認済み" },
  { id: "seller-05", name: "京都ホログラム堂", shopName: "京都ホログラム堂", trustBadge: "店舗確認済み / 鑑定対応", shipmentSlaHours: 48, avatarLabel: "京", city: "京都府京都市", rating: 4.9, followers: 1440, repeatBuyerRate: 39, responseMinutes: 22, verificationStatus: "店舗確認済み" },
  { id: "seller-06", name: "名古屋トレカ便", shopName: "名古屋トレカ便", trustBadge: "本人確認済み / 当日発送率高", shipmentSlaHours: 24, avatarLabel: "便", city: "愛知県名古屋市", rating: 4.6, followers: 760, repeatBuyerRate: 31, responseMinutes: 27, verificationStatus: "本人確認済み" },
  { id: "seller-07", name: "札幌レアカード商会", shopName: "札幌レアカード商会", trustBadge: "店舗確認済み / 高額取引実績", shipmentSlaHours: 72, avatarLabel: "札", city: "北海道札幌市", rating: 4.8, followers: 1180, repeatBuyerRate: 37, responseMinutes: 30, verificationStatus: "店舗確認済み" },
  { id: "seller-08", name: "福岡カードラボ", shopName: "福岡カードラボ", trustBadge: "本人確認済み / 梱包評価高", shipmentSlaHours: 48, avatarLabel: "福", city: "福岡県福岡市", rating: 4.7, followers: 880, repeatBuyerRate: 29, responseMinutes: 21, verificationStatus: "本人確認済み" },
  { id: "seller-09", name: "横浜ミントデッキ", shopName: "横浜ミントデッキ", trustBadge: "店舗確認済み / 応答迅速", shipmentSlaHours: 24, avatarLabel: "横", city: "神奈川県横浜市", rating: 4.9, followers: 1650, repeatBuyerRate: 44, responseMinutes: 15, verificationStatus: "店舗確認済み" },
  { id: "seller-10", name: "神戸コレクタブルズ", shopName: "神戸コレクタブルズ", trustBadge: "本人確認済み / 初回限定鑑定対応", shipmentSlaHours: 48, avatarLabel: "神", city: "兵庫県神戸市", rating: 4.7, followers: 710, repeatBuyerRate: 27, responseMinutes: 29, verificationStatus: "本人確認済み" },
];

const buyers: Buyer[] = [
  { id: "buyer-01", name: "田中太郎", city: "東京都新宿区", purchaseCount: 12 },
  { id: "buyer-02", name: "佐藤花子", city: "神奈川県川崎市", purchaseCount: 8 },
  { id: "buyer-03", name: "鈴木一郎", city: "埼玉県さいたま市", purchaseCount: 6 },
  { id: "buyer-04", name: "高橋美咲", city: "千葉県船橋市", purchaseCount: 11 },
  { id: "buyer-05", name: "伊藤健太", city: "大阪府吹田市", purchaseCount: 5 },
  { id: "buyer-06", name: "渡辺真理", city: "愛知県豊田市", purchaseCount: 7 },
  { id: "buyer-07", name: "山本大輔", city: "京都府宇治市", purchaseCount: 4 },
  { id: "buyer-08", name: "中村あかり", city: "福岡県福岡市", purchaseCount: 9 },
  { id: "buyer-09", name: "小林裕子", city: "北海道札幌市", purchaseCount: 3 },
  { id: "buyer-10", name: "加藤翔", city: "兵庫県西宮市", purchaseCount: 10 },
];

const listings: Listing[] = [
  { id: "listing-01", title: "リザードンex SAR", category: "ポケモンカード", sellerId: "seller-01", conditionRank: "A", conditionSummary: "表面左下に微細な白欠けがあります。裏面はセンタリング良好で撮影済みです。", priceYen: 59800, askPriceYen: 62000, floorPriceYen: 56000, watchers: 128, shippingPolicy: "24時間以内発送、硬質ケース梱包", status: "公開中", appraisalAvailable: true, featured: true, liveSessionId: "live-01", description: "ライブ配信では表面と裏面を順に拡大し、白欠け位置を先に案内します。高額帯のため、購入前に配送条件と鑑定可否を確認できます。", notes: "裏面右下にごく浅い点傷があります。トラブル回避のため撮影画像を必ず確認してください。", imageLabels: ["深藍ホログラム面", "角の状態", "裏面センタリング"], createdAt: "2025-12-12T20:15:00+09:00", updatedAt: "2026-03-07T19:10:00+09:00" },
  { id: "listing-02", title: "ナンジャモ SR", category: "ポケモンカード", sellerId: "seller-02", conditionRank: "B", conditionSummary: "裏面中央に浅い線傷があります。光を当てると確認できるため、配信中に角度を変えて説明します。", priceYen: 27800, askPriceYen: 29500, floorPriceYen: 25000, watchers: 76, shippingPolicy: "48時間以内発送、防水梱包", status: "公開中", appraisalAvailable: true, featured: true, liveSessionId: "live-04", description: "高額カードに慣れていない buyer 向けに、傷の見え方と価格差の理由を簡潔に説明します。配送前に再撮影を行い、認識ズレを減らします。", notes: "追加写真の要望が多いため、角度違いを3枚保存済みです。", imageLabels: ["正面アップ", "裏面線傷", "スリーブ装着"], createdAt: "2025-12-24T18:30:00+09:00", updatedAt: "2026-03-05T15:20:00+09:00" },
  { id: "listing-03", title: "青眼の白龍 レリーフ", category: "遊戯王", sellerId: "seller-03", conditionRank: "B", conditionSummary: "右上角に小さな欠けがあります。ホログラム面は比較的きれいで、裏面は軽い擦れです。", priceYen: 74800, askPriceYen: 78000, floorPriceYen: 71000, watchers: 54, shippingPolicy: "鑑定対応可、72時間以内発送", status: "審査待ち", appraisalAvailable: true, featured: false, liveSessionId: "live-03", description: "初期レリーフのため、ホログラム面と角の状態を分けて確認できます。鑑定オプションを選ぶ場合は追加で2営業日を見込みます。", notes: "購入前に鑑定有無の確認を必須化します。", imageLabels: ["ホログラム正面", "右上角の欠け", "裏面擦れ"], createdAt: "2026-01-05T21:00:00+09:00", updatedAt: "2026-03-02T20:00:00+09:00" },
  { id: "listing-04", title: "ルフィ SEC パラレル", category: "ワンピースカード", sellerId: "seller-04", conditionRank: "S", conditionSummary: "美品で目立つ傷はありません。スリーブとローダー保管です。", priceYen: 18200, askPriceYen: 19500, floorPriceYen: 16500, watchers: 96, shippingPolicy: "24時間以内発送、追跡付き", status: "公開中", appraisalAvailable: false, featured: true, liveSessionId: "live-02", description: "初見 buyer 向けに、表面、裏面、角の順で確認できる画像を用意しています。発送は当日締めで一括処理します。", notes: "価格変動が早いため、ライブ中の最低価格は 16,500 円で固定します。", imageLabels: ["正面", "裏面", "四隅"], createdAt: "2026-01-18T19:05:00+09:00", updatedAt: "2026-03-08T09:40:00+09:00" },
  { id: "listing-05", title: "ミモザ SAR", category: "ポケモンカード", sellerId: "seller-05", conditionRank: "A", conditionSummary: "裏面右下に点傷がありますが、正面は良好です。", priceYen: 46800, askPriceYen: 49000, floorPriceYen: 43500, watchers: 62, shippingPolicy: "48時間以内発送、防水梱包", status: "公開中", appraisalAvailable: true, featured: false, liveSessionId: "live-01", description: "高単価帯のため、配送条件と返品可否を購入前に確認できます。状態説明カードに点傷箇所を明示しています。", notes: "過去 7 日の相場中央値は 46,500 円です。", imageLabels: ["カード正面", "点傷位置", "梱包見本"], createdAt: "2026-01-29T20:00:00+09:00", updatedAt: "2026-03-01T12:00:00+09:00" },
  { id: "listing-06", title: "リーリエの全力 SR", category: "ポケモンカード", sellerId: "seller-06", conditionRank: "B", conditionSummary: "表面上部に擦れがあります。裏面左下にごく小さな白欠けがあります。", priceYen: 128000, askPriceYen: 135000, floorPriceYen: 119000, watchers: 41, shippingPolicy: "鑑定オプション推奨、硬質ケース梱包", status: "保留", appraisalAvailable: true, featured: false, description: "相場変動が大きいため、価格履歴を下段で公開しています。購入前の確認ダイアログでは配送予定と総額を一面で表示します。", notes: "鑑定リクエストがある場合は必ず事前確認。", imageLabels: ["表面擦れ", "裏面左下", "価格履歴用サムネイル"], createdAt: "2026-02-02T18:00:00+09:00", updatedAt: "2026-03-03T16:10:00+09:00" },
  { id: "listing-07", title: "ブラッキーVMAX CSR", category: "ポケモンカード", sellerId: "seller-07", conditionRank: "A", conditionSummary: "角の状態は良好で、中央線は確認されていません。", priceYen: 23800, askPriceYen: 25000, floorPriceYen: 22000, watchers: 88, shippingPolicy: "24時間以内発送、追跡付き", status: "公開中", appraisalAvailable: false, featured: true, liveSessionId: "live-06", description: "初心者向けに状態カードを簡潔に整理し、配信内でも同じ順序で説明します。固定価格切替の候補として設定しています。", notes: "配信終了 10 分前に固定価格へ切替予定。", imageLabels: ["正面全体", "角拡大", "裏面"], createdAt: "2026-02-08T17:45:00+09:00", updatedAt: "2026-03-04T13:45:00+09:00" },
  { id: "listing-08", title: "ナミ パラレル", category: "ワンピースカード", sellerId: "seller-08", conditionRank: "A", conditionSummary: "表面は美品で、裏面右上に微細な点傷があります。", priceYen: 9800, askPriceYen: 10800, floorPriceYen: 9000, watchers: 109, shippingPolicy: "24時間以内発送", status: "公開中", appraisalAvailable: false, featured: true, liveSessionId: "live-02", description: "低単価帯ですが、質問への応答時間と梱包方針を明示しています。ライブ配信中に状態の見え方を確認できます。", notes: "まとめ買い対象です。", imageLabels: ["正面", "裏面右上", "梱包例"], createdAt: "2026-02-13T19:20:00+09:00", updatedAt: "2026-03-07T11:45:00+09:00" },
  { id: "listing-09", title: "旧裏フシギバナ", category: "ポケモンカード", sellerId: "seller-09", conditionRank: "C", conditionSummary: "全面に軽い擦れがあります。裏面にも細かい使用感があります。", priceYen: 15800, askPriceYen: 16800, floorPriceYen: 14000, watchers: 37, shippingPolicy: "48時間以内発送、保護フィルム同梱", status: "下書き", appraisalAvailable: false, featured: false, description: "旧裏ならではの使用感を正直に伝えることを重視しています。購入前に返品条件も確認できます。", notes: "撮影差し替えが必要です。", imageLabels: ["表面全体", "擦れの拡大", "裏面"], createdAt: "2026-02-19T16:10:00+09:00", updatedAt: "2026-03-06T09:15:00+09:00" },
  { id: "listing-10", title: "未開封BOX 151", category: "未開封商品", sellerId: "seller-10", conditionRank: "S", conditionSummary: "シュリンク付きで、箱角の潰れはありません。", priceYen: 24500, askPriceYen: 26000, floorPriceYen: 23000, watchers: 132, shippingPolicy: "24時間以内発送、追跡と補償付き", status: "公開中", appraisalAvailable: true, featured: true, liveSessionId: "live-07", description: "未開封商品のため、封入状態と保管方法を先に説明します。購入確認時に配送補償の有無を選べます。", notes: "箱の四隅写真を撮影済み。", imageLabels: ["箱正面", "四隅確認", "シュリンク"], createdAt: "2026-02-22T20:40:00+09:00", updatedAt: "2026-03-08T08:10:00+09:00" },
];

const liveSessions: LiveSession[] = [
  { id: "live-01", sellerId: "seller-01", title: "今夜のポケカ高額枠", featuredCategory: "ポケモンカード", trustHighlight: "状態説明を先に読み上げます", startsAt: "2026-03-08T21:00:00+09:00", viewers: 312, reservationCount: 124, status: "開始前", featuredListingIds: ["listing-01", "listing-05"], popularityScore: 96, offerMode: "auction", responseTimeText: "平均18分で返信", description: "高額 SAR を中心に、状態確認と配送条件を先に案内する配信です。" },
  { id: "live-02", sellerId: "seller-04", title: "ワンピースカード 青系まとめ", featuredCategory: "ワンピースカード", trustHighlight: "全品24時間以内に発送開始", startsAt: "2026-03-08T22:00:00+09:00", viewers: 244, reservationCount: 98, status: "開始前", featuredListingIds: ["listing-04", "listing-08"], popularityScore: 88, offerMode: "auction", responseTimeText: "平均12分で返信", description: "テンポよく回しながらも、発送条件と傷の見え方を最初に共有します。" },
  { id: "live-03", sellerId: "seller-03", title: "遊戯王 初期レリーフ特集", featuredCategory: "遊戯王", trustHighlight: "裏面の拡大写真を先に提示", startsAt: "2026-03-09T20:30:00+09:00", viewers: 179, reservationCount: 84, status: "開始前", featuredListingIds: ["listing-03"], popularityScore: 81, offerMode: "auction", responseTimeText: "平均16分で返信", description: "初期レリーフのホログラム差と角の状態を比較しながら販売します。" },
  { id: "live-04", sellerId: "seller-02", title: "ポケカ SAR 厳選回", featuredCategory: "ポケモンカード", trustHighlight: "鑑定オプションの所要時間を先に説明", startsAt: "2026-03-10T21:30:00+09:00", viewers: 211, reservationCount: 76, status: "開始前", featuredListingIds: ["listing-02"], popularityScore: 75, offerMode: "auction", responseTimeText: "平均24分で返信", description: "状態説明カードを使い、鑑定オプション込みで判断しやすい配信にします。" },
  { id: "live-05", sellerId: "seller-05", title: "デッキパーツ即売会", featuredCategory: "ポケモンカード", trustHighlight: "まとめ買い送料を事前表示", startsAt: "2026-03-06T20:00:00+09:00", viewers: 138, reservationCount: 55, status: "終了", featuredListingIds: ["listing-05"], popularityScore: 62, offerMode: "fixed", responseTimeText: "平均22分で返信", description: "まとめ買い向けに送料の見通しを先に共有した配信です。" },
  { id: "live-06", sellerId: "seller-07", title: "旧裏カード 夜会", featuredCategory: "ポケモンカード", trustHighlight: "白欠け箇所を先に表示", startsAt: "2026-03-08T19:00:00+09:00", viewers: 166, reservationCount: 64, status: "配信中", featuredListingIds: ["listing-07"], popularityScore: 79, offerMode: "auction", responseTimeText: "平均30分で返信", description: "価格を上げる前に、白欠けや擦れの位置を確認してから進行しています。" },
  { id: "live-07", sellerId: "seller-10", title: "未開封BOX 厳選販売", featuredCategory: "未開封商品", trustHighlight: "封入状態と保管方法を先に説明", startsAt: "2026-03-11T20:00:00+09:00", viewers: 228, reservationCount: 101, status: "開始前", featuredListingIds: ["listing-10"], popularityScore: 85, offerMode: "fixed", responseTimeText: "平均29分で返信", description: "未開封BOXの外装状態と保管環境を先に説明します。" },
  { id: "live-08", sellerId: "seller-08", title: "女性配信者の安心出品回", featuredCategory: "ポケモンカード", trustHighlight: "梱包方法を実演で案内", startsAt: "2026-03-12T21:00:00+09:00", viewers: 147, reservationCount: 48, status: "開始前", featuredListingIds: ["listing-08"], popularityScore: 58, offerMode: "auction", responseTimeText: "平均21分で返信", description: "梱包方法を実演し、不安を減らしながら進行します。" },
  { id: "live-09", sellerId: "seller-09", title: "店舗在庫一掃ライブ", featuredCategory: "ポケモンカード", trustHighlight: "店舗確認済み seller が配信", startsAt: "2026-03-13T20:30:00+09:00", viewers: 189, reservationCount: 70, status: "開始前", featuredListingIds: ["listing-09"], popularityScore: 63, offerMode: "fixed", responseTimeText: "平均15分で返信", description: "価格調整を素早く行いながら、店舗在庫の説明を丁寧に進める配信です。" },
  { id: "live-10", sellerId: "seller-06", title: "高額サインカード鑑定対応枠", featuredCategory: "サインカード", trustHighlight: "高額品は全件鑑定オプション可", startsAt: "2026-03-14T22:00:00+09:00", viewers: 121, reservationCount: 42, status: "開始前", featuredListingIds: ["listing-06"], popularityScore: 57, offerMode: "auction", responseTimeText: "平均27分で返信", description: "高額帯に絞り、鑑定と配送条件を最初に確認する配信です。" },
];

const transactions: Transaction[] = [
  { id: "txn-01", listingId: "listing-01", buyerId: "buyer-01", sellerId: "seller-01", amountYen: 59800, status: "発送準備", shipmentStatus: "梱包中", appraisalStatus: "申込済み", disputeStatus: "なし", priority: "高", inquiryCount: 1, createdAt: "2026-02-01T10:00:00+09:00", updatedAt: "2026-03-08T08:30:00+09:00", dueAt: "2026-03-08T18:00:00+09:00", note: "鑑定同梱のため発送前に状態再確認。", shipmentTrackingNumber: "JP-3984-2211" },
  { id: "txn-02", listingId: "listing-02", buyerId: "buyer-02", sellerId: "seller-02", amountYen: 27800, status: "入金済み", shipmentStatus: "未着手", appraisalStatus: "進行中", disputeStatus: "なし", priority: "中", inquiryCount: 0, createdAt: "2026-01-25T11:20:00+09:00", updatedAt: "2026-03-07T19:40:00+09:00", dueAt: "2026-03-09T12:00:00+09:00", note: "鑑定センター返送待ち。" },
  { id: "txn-03", listingId: "listing-03", buyerId: "buyer-03", sellerId: "seller-03", amountYen: 74800, status: "鑑定保留", shipmentStatus: "未着手", appraisalStatus: "進行中", disputeStatus: "確認中", priority: "高", inquiryCount: 2, createdAt: "2026-01-14T09:10:00+09:00", updatedAt: "2026-03-07T10:10:00+09:00", dueAt: "2026-03-08T17:00:00+09:00", note: "裏面擦れの認識違いがあり、追加撮影を案内済み。" },
  { id: "txn-04", listingId: "listing-04", buyerId: "buyer-04", sellerId: "seller-04", amountYen: 18200, status: "発送済み", shipmentStatus: "発送済み", appraisalStatus: "未利用", disputeStatus: "なし", priority: "低", inquiryCount: 0, createdAt: "2026-01-07T20:00:00+09:00", updatedAt: "2026-03-06T14:10:00+09:00", dueAt: "2026-03-07T20:00:00+09:00", note: "追跡番号送付済み。", shipmentTrackingNumber: "JP-5521-8477" },
  { id: "txn-05", listingId: "listing-05", buyerId: "buyer-05", sellerId: "seller-05", amountYen: 46800, status: "問い合わせ対応中", shipmentStatus: "梱包中", appraisalStatus: "申込済み", disputeStatus: "確認中", priority: "高", inquiryCount: 3, createdAt: "2026-01-30T18:30:00+09:00", updatedAt: "2026-03-08T07:55:00+09:00", dueAt: "2026-03-08T16:00:00+09:00", note: "点傷の見え方について buyer へ返信中。" },
  { id: "txn-06", listingId: "listing-06", buyerId: "buyer-06", sellerId: "seller-06", amountYen: 128000, status: "入金済み", shipmentStatus: "未着手", appraisalStatus: "申込済み", disputeStatus: "なし", priority: "高", inquiryCount: 1, createdAt: "2026-02-04T12:10:00+09:00", updatedAt: "2026-03-05T13:00:00+09:00", dueAt: "2026-03-10T18:00:00+09:00", note: "鑑定オプションと保険配送を選択。" },
  { id: "txn-07", listingId: "listing-07", buyerId: "buyer-07", sellerId: "seller-07", amountYen: 23800, status: "完了", shipmentStatus: "発送済み", appraisalStatus: "未利用", disputeStatus: "解決済み", priority: "低", inquiryCount: 0, createdAt: "2026-02-11T19:05:00+09:00", updatedAt: "2026-03-03T09:30:00+09:00", dueAt: "2026-03-04T15:00:00+09:00", note: "受取確認済み。" },
  { id: "txn-08", listingId: "listing-08", buyerId: "buyer-08", sellerId: "seller-08", amountYen: 9800, status: "発送準備", shipmentStatus: "梱包中", appraisalStatus: "未利用", disputeStatus: "なし", priority: "中", inquiryCount: 1, createdAt: "2026-02-18T09:40:00+09:00", updatedAt: "2026-03-08T10:05:00+09:00", dueAt: "2026-03-08T20:00:00+09:00", note: "まとめ買いの送料確認待ち。" },
  { id: "txn-09", listingId: "listing-09", buyerId: "buyer-09", sellerId: "seller-09", amountYen: 15800, status: "発送済み", shipmentStatus: "発送済み", appraisalStatus: "未利用", disputeStatus: "なし", priority: "中", inquiryCount: 0, createdAt: "2026-02-22T17:00:00+09:00", updatedAt: "2026-03-02T12:00:00+09:00", dueAt: "2026-03-03T18:00:00+09:00", note: "古いカードのため状態説明を再送済み。", shipmentTrackingNumber: "JP-6640-1291" },
  { id: "txn-10", listingId: "listing-10", buyerId: "buyer-10", sellerId: "seller-10", amountYen: 24500, status: "入金済み", shipmentStatus: "未着手", appraisalStatus: "完了", disputeStatus: "なし", priority: "中", inquiryCount: 0, createdAt: "2026-02-27T14:30:00+09:00", updatedAt: "2026-03-08T09:00:00+09:00", dueAt: "2026-03-09T18:30:00+09:00", note: "補償付き配送を利用。", shipmentTrackingNumber: "JP-7091-5532" },
];

const questions: Question[] = [
  { id: "question-01", liveSessionId: "live-06", buyerName: "田中太郎", message: "裏面左上の白欠けをもう一度見せてください。", answered: false, createdAt: "2026-03-08T19:12:00+09:00" },
  { id: "question-02", liveSessionId: "live-06", buyerName: "佐藤花子", message: "固定価格に切り替える予定はありますか。", answered: true, createdAt: "2026-03-08T19:15:00+09:00" },
  { id: "question-03", liveSessionId: "live-01", buyerName: "鈴木一郎", message: "配送は鑑定後でも24時間以内に始まりますか。", answered: true, createdAt: "2026-03-08T18:40:00+09:00" },
  { id: "question-04", liveSessionId: "live-02", buyerName: "高橋美咲", message: "まとめ買い時の送料はどうなりますか。", answered: false, createdAt: "2026-03-08T18:52:00+09:00" },
  { id: "question-05", liveSessionId: "live-06", buyerName: "伊藤健太", message: "角度違いの写真は追加できますか。", answered: true, createdAt: "2026-03-08T19:18:00+09:00" },
];

const bids: Bid[] = [
  { id: "bid-01", liveSessionId: "live-06", bidderName: "田中太郎", amountYen: 21800, createdAt: "2026-03-08T19:13:00+09:00" },
  { id: "bid-02", liveSessionId: "live-06", bidderName: "佐藤花子", amountYen: 22500, createdAt: "2026-03-08T19:14:00+09:00" },
  { id: "bid-03", liveSessionId: "live-06", bidderName: "高橋美咲", amountYen: 23100, createdAt: "2026-03-08T19:16:00+09:00" },
  { id: "bid-04", liveSessionId: "live-01", bidderName: "加藤翔", amountYen: 60100, createdAt: "2026-03-08T18:45:00+09:00" },
  { id: "bid-05", liveSessionId: "live-02", bidderName: "中村あかり", amountYen: 18400, createdAt: "2026-03-08T18:55:00+09:00" },
];

const shippingTemplates: ShippingTemplate[] = [
  { id: "ship-01", name: "標準トレカ便", carrier: "ヤマト運輸", leadTime: "24時間以内", insuranceIncluded: false, note: "硬質ケース + 防水袋で発送します。" },
  { id: "ship-02", name: "高額カード便", carrier: "佐川急便", leadTime: "48時間以内", insuranceIncluded: true, note: "補償付きで発送し、受取確認を必須にします。" },
  { id: "ship-03", name: "鑑定同梱便", carrier: "日本郵便", leadTime: "72時間以内", insuranceIncluded: true, note: "鑑定機関の返送待ちを含みます。" },
  { id: "ship-04", name: "未開封BOX便", carrier: "ヤマト運輸", leadTime: "24時間以内", insuranceIncluded: true, note: "箱潰れ防止の緩衝材を追加します。" },
  { id: "ship-05", name: "まとめ買い便", carrier: "日本郵便", leadTime: "48時間以内", insuranceIncluded: false, note: "複数商品を一括梱包し、送料を抑えます。" },
];

const settings: AppSettings = {
  notifications: {
    email: true,
    line: true,
    push: false,
    startReminderMinutes: "10",
  },
  shipping: {
    defaultCarrier: "ヤマト運輸",
    standardLeadTime: "24時間以内",
    appraisalDefault: true,
    packingMemo: "高額商品は硬質ケースと緩衝材を必須にする。",
  },
};

const profile: Profile = {
  displayName: "カード蔵 東京店",
  storeName: "カード蔵 東京店",
  bio: "ポケモンカードの高額帯を中心に、状態説明を丁寧に行う配信を運営しています。",
  location: "東京都渋谷区神宮前",
  email: "support@koretori-demo.jp",
  phone: "03-4580-1122",
  avatarLabel: "蔵",
  publicComment: "傷の見え方が気になる場合は、配信前の質問も歓迎しています。",
};

const kyc: KycStatus = {
  status: "承認済み",
  verifiedAt: "2026-02-20T12:00:00+09:00",
  nextStep: "高額商品向けの追加本人確認は不要です。",
  reviewNotes: "店舗確認済み書類と口座確認が完了しています。",
};

const activities: ActivityItem[] = [
  { id: "act-01", actor: "カード蔵 東京店", eventType: "発送遅延リスク", target: "リザードンex SAR", at: "2026-03-08T08:30:00+09:00", nextAction: "鑑定返送後に追跡番号を送る" },
  { id: "act-02", actor: "蒼月トレカ", eventType: "ライブ予約", target: "ポケカ SAR 厳選回", at: "2026-03-08T09:10:00+09:00", nextAction: "開始10分前通知を送る" },
  { id: "act-03", actor: "銀河カード市場", eventType: "質問対応", target: "青眼の白龍 レリーフ", at: "2026-03-08T09:45:00+09:00", nextAction: "裏面の追加写真を共有する" },
  { id: "act-04", actor: "赤羽コレクト", eventType: "固定価格切替", target: "ルフィ SEC パラレル", at: "2026-03-08T10:05:00+09:00", nextAction: "ライブ終了前に価格を固定する" },
  { id: "act-05", actor: "神戸コレクタブルズ", eventType: "購入確定", target: "未開封BOX 151", at: "2026-03-08T10:20:00+09:00", nextAction: "補償付き配送を手配する" },
];

const dashboardSeries: ChartPoint[] = [
  { label: "3/1", gmvYen: 1210000, conversionRate: 12.4, completedTransactions: 18 },
  { label: "3/2", gmvYen: 1310000, conversionRate: 13.1, completedTransactions: 19 },
  { label: "3/3", gmvYen: 1265000, conversionRate: 12.8, completedTransactions: 17 },
  { label: "3/4", gmvYen: 1420000, conversionRate: 13.9, completedTransactions: 21 },
  { label: "3/5", gmvYen: 1500000, conversionRate: 14.5, completedTransactions: 22 },
  { label: "3/6", gmvYen: 1468000, conversionRate: 14.1, completedTransactions: 20 },
  { label: "3/7", gmvYen: 1560000, conversionRate: 15.2, completedTransactions: 23 },
  { label: "3/8", gmvYen: 1620000, conversionRate: 15.8, completedTransactions: 24 },
];

export function createDemoStore(): DemoStore {
  return {
    sellers,
    buyers,
    listings,
    liveSessions,
    transactions,
    questions,
    bids,
    shippingTemplates,
    settings,
    profile,
    kyc,
    activities,
    dashboardSeries,
  };
}
