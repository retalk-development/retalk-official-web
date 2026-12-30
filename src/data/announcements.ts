export const ANNOUNCEMENT_TYPES = ["update", "important", "news"] as const;

export type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];

export type Announcement = {
  id: string;
  publishedAt: string;
  type: AnnouncementType;
  title: string;
  summary: string;
  body: readonly string[];
};

export const UPDATES_SCHEMA_VERSION = 1;

export type UpdatesFeed = {
  schemaVersion: typeof UPDATES_SCHEMA_VERSION;
  items: readonly Announcement[];
};

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MARKUP_PATTERN = /[<>]|<\/?[a-z][\s\S]*?>|javascript:/i;
const EXTERNAL_URL_PATTERN = /(?:https?:\/\/|\/\/|www\.|mailto:|data:)/i;

export const announcementTypeLabels: Record<AnnouncementType, string> = {
  update: "アップデート",
  important: "重要",
  news: "ニュース",
};

export const announcements = [
  {
    id: "stamu-aphasia-ver-1-4-2-release",
    publishedAt: "2026-12-30",
    type: "update",
    title: "STAMU Aphasia Ver.1.4.2を公開しました",
    summary: "日常生活でのコミュニケーションを支えるAAC（拡大・代替コミュニケーション）機能「伝える」「聞く」を追加しました。",
    body: [
      "2026年12月28日、STAMU Aphasia Ver.1.4.2をApp Storeで公開しました。",
      "今回のアップデートでは、日々のことばの練習に加え、生活の中で意思を伝え、相手のことばを理解するためのコミュニケーション機能を追加しました。",
      "「伝える」では、生活場面に応じた絵カードやことばを選び、関連する語を組み合わせて文章を作り、音声で読み上げることができます。よく使うことばはお気に入りに登録できます。",
      "「聞く」では、相手の話したことばを端末内で音声認識して文字で表示します。文字サイズの調整や、手動入力・修正にも対応しています。",
      "カードの表示枚数、読み上げ速度、文字サイズ、生活場面や語彙の表示を利用者ごとに調整できます。利用者ごとの設定からコミュニケーション機能を有効にしてご利用ください。",
      "AACの会話内容や録音は保存しません。音声認識の結果は誤ることがあるため、必要に応じて内容を確認してください。",
      "STAMU Aphasiaは引き続き無料で、iPhoneとiPadに対応しています。日々の練習とコミュニケーションを支えるアプリとして、今後も改善を続けてまいります。",
      "ことばのリハビリを、もっと日常へ。",
    ],
  },
  {
    id: "stamu-aphasia-100-downloads",
    publishedAt: "2026-12-27",
    type: "news",
    title: "STAMU Aphasiaの初回ダウンロード数が100件を突破しました",
    summary: "2026年10月3日の公開以来、App Storeでの初回ダウンロード数が100件を突破しました（2026年12月26日時点）。",
    body: [
      "2026年10月3日の公開以来、App Storeでの初回ダウンロード数が100件を突破しました（2026年12月26日時点）。",
      "ご利用いただいた皆さま、関心をお寄せいただいた皆さまに、心より感謝申し上げます。",
      "今後も、失語症のある方の日々のことばの練習や言語聴覚士による支援に役立つよう、使いやすさと品質の向上に取り組んでまいります。",
    ],
  },
  {
    id: "stamu-evidence-launch",
    publishedAt: "2026-12-24",
    type: "news",
    title: "STAMU Evidenceを公開しました",
    summary:
      "失語症の臨床・学習に役立つ国内外の研究を日本語で紹介する文献集「STAMU Evidence」を公式サイトで公開しました。",
    body: [
      "初回は50本の文献を掲載しました。症状・予後・訓練法・評価法などから文献を探すことができます。",
      "各記事では研究方法、結果、著者の考察、臨床での読み解き、研究の限界を整理し、原著とライセンス情報を掲載しています。",
      "AI支援による独自の日本語解説です。診断や個別の治療方針を代替するものではありません。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-4-1-release",
    publishedAt: "2026-12-12",
    type: "update",
    title: "STAMU Aphasia Ver.1.4.1を公開しました",
    summary:
      "STAMU Aphasia Ver.1.4.1を公開しました。訓練機能、教材品質、出題方式、臨床支援機能などを幅広く改善しました。",
    body: [
      "STAMU Aphasia Ver.1.4.1をApp Storeで公開しました。",
      "今回のアップデートでは、失語症のある方の自主訓練や、言語聴覚士による臨床での活用をより支援できるよう、訓練機能・教材・操作性を幅広く改善しました。",
      "主なアップデート内容:",
      "・単語理解、意味、音韻、書字、品詞などの訓練画面と操作性の改善",
      "・課題説明や回答後のフィードバックの見直し",
      "・名詞語彙のカテゴリー分類・表記の見直し",
      "・短文・品詞課題の教材品質の改善",
      "・提示回数の少ない語彙を優先する出題方式の改善",
      "・利用者の検索・並べ替え・選択画面の改善",
      "・ST Dashboardの読み込み性能と語彙分析の改善",
      "・訓練記録の保存やデータ移行処理の改善",
      "・各種不具合の修正と安定性の向上",
      "STAMU Aphasiaは、引き続き無料でご利用いただけます。",
      "今後も、失語症のある方や言語聴覚士の皆さまにとって、より使いやすく、日々のことばのリハビリに役立つアプリを目指して改善を続けてまいります。",
      "ことばのリハビリを、もっと日常へ。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-4-release",
    publishedAt: "2026-11-01",
    type: "update",
    title: "STAMU Aphasia Ver.1.4を公開しました",
    summary: "STAMU Aphasia Ver.1.4を公開しました。支援ダッシュボード、条件別・反応時間・語彙分析などを改善しました。",
    body: [
      "STAMU Aphasia Ver.1.4をApp Storeで公開しました。",
      "今回のアップデートでは、言語聴覚士による訓練結果の振り返りや分析をより充実させました。利用者ごとの成績に加え、訓練条件や語彙ごとの傾向を詳しく確認できます。",
      "主な更新内容:",
      "・支援ダッシュボードを再設計し、訓練結果の分析機能を充実させました。",
      "・利用者の属性や複数の訓練条件に応じた分析を追加しました。",
      "・正答率に加え、反応時間を確認できる分析機能を充実させました。",
      "・最大500語の教材語彙について、期間や条件で絞り込んで結果を振り返れるようにしました。",
      "・かなの読み課題の候補を拡充し、臨床用訓練の刺激の出題バランスを改善しました。",
      "・研究データの書き出し導線などを整理しました。研究モードは引き続き試験提供です。",
      "分析機能は専門職による振り返りを補助するものであり、診断、予後予測、治療効果の判定を自動で行うものではありません。",
      "STAMU Aphasiaは無料で利用でき、iPhoneとiPadに対応しています。Android版は未公開です。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-3-1-release",
    publishedAt: "2026-10-22",
    type: "update",
    title: "STAMU Aphasia Ver.1.3.1を公開しました",
    summary: "STAMU Aphasia Ver.1.3.1をApp Storeで公開しました。臨床情報の管理と、安全なデータ移行を中心に改善しています。",
    body: [
      "STAMU Aphasia Ver.1.3.1をApp Storeで公開しました。",
      "今回のアップデートでは、利用者ごとの臨床情報を記録し、日々の支援や端末間の引き継ぎに活用しやすくするための改善を行いました。",
      "主な更新内容:",
      "・STAMU導入判定を保存し、訂正の履歴を確認できるようにしました。",
      "・基本情報、臨床情報、評価記録、リハビリ記録などを患者単位の暗号化ファイルとして書き出し・取り込みできる臨床データ移行（Clinical Transfer）を追加しました。",
      "・リハビリ時間の集計と、カルテ用テキストのコピー・共有を改善しました。",
      "・自主練習データを期間指定で書き出す機能を改善しました。",
      "・語彙表記や誤答フィードバックなど、訓練画面の見やすさを改善しました。",
      "臨床データ移行（Clinical Transfer）と自主練習データの移行は、ファイルを書き出して確認後に取り込む機能です。クラウド同期やリアルタイム同期ではありません。",
      "リハビリ時間は推定値であり、診療報酬上の実施時間を証明するものではありません。",
      "本アプリは、ことばのリハビリ、記録、評価、支援を補助するもので、診断、予後予測、治療判断を行いません。",
      "App Storeで公開中です。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-3-0-release",
    publishedAt: "2026-10-17",
    type: "update",
    title: "STAMU Aphasia Ver.1.3.0を公開しました",
    summary: "STAMU Aphasia Ver.1.3.0をApp Storeで公開しました。自主練習と振り返りを使いやすくする更新です。",
    body: [
      "STAMU Aphasia Ver.1.3.0をApp Storeで公開しました。",
      "今回のアップデートでは、日々の自主練習と臨床での振り返りをより使いやすくするため、複数の更新を行いました。",
      "主な更新内容:",
      "・訓練中のフィードバックや画面表示を改善しました。",
      "・「あなたの訓練」の開始・再開と結果画面を使いやすくしました。",
      "・リハビリ時間（推定）の表示を追加しました。",
      "・研究モードの操作性を改善しました。",
      "・SLTAのグラフ表示とPDF出力を改善しました。",
      "・絵カードや文字選択肢の表示を改善しました。",
      "・完了したリハビリ記録のSOAPを後から編集できるようにしました。",
      "リハビリ時間は推定値であり、診療報酬上の実施時間を証明するものではありません。",
      "本アプリは、ことばの自主練習と記録の支援を目的としています。診断、予後の予測、治療効果の保証は行いません。",
      "App Storeで公開中です。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-2-release",
    publishedAt: "2026-10-08",
    type: "update",
    title: "STAMU Aphasia Ver.1.2をリリースしました",
    summary:
      "STAMU Aphasia Ver.1.2を公開しました。言語聴覚士・研究利用を支える機能を中心に改善しています。",
    body: [
      "STAMU Aphasia Ver.1.2を公開しました。",
      "今回のアップデートでは、言語聴覚士・研究利用を支える機能を中心に改善しています。",
      "主な更新内容:",
      "・研究用モード／研究データ出力の改善",
      "・端末間でデータを引き継ぐ Transfer 機能",
      "・Research CSV の日本語ラベル・項目説明の充実",
      "・SLTA入力画面など各種UIの改善",
      "・データ移行時の安全性・エラー表示の改善",
      "STAMU Aphasiaは、失語症の自主訓練を「やって終わり」にせず、訓練・記録・振り返りを次の支援につなげることを目指しています。",
      "今後も、臨床で使いやすい形を少しずつ改善していきます。",
    ],
  },
  {
    id: "stamu-aphasia-ver-1-0-app-store",
    publishedAt: "2026-10-03",
    type: "update",
    title: "STAMU Aphasia Ver.1.0 App Store公開",
    summary: "STAMU Aphasia Ver.1.0をApp Storeで公開しました。",
    body: ["2026年10月3日、STAMU Aphasia Ver.1.0をApp Storeで公開しました。"],
  },
] as const satisfies readonly Announcement[];

export function findAnnouncementViolations(items: readonly Announcement[]): string[] {
  const violations: string[] = [];
  const seenIds = new Set<string>();

  items.forEach((item, index) => {
    const label = `items[${index}]`;
    if (!ID_PATTERN.test(item.id)) {
      violations.push(`${label}.id must be a lowercase slug`);
    }
    if (seenIds.has(item.id)) {
      violations.push(`${label}.id duplicates ${item.id}`);
    }
    seenIds.add(item.id);

    if (!isIsoDate(item.publishedAt)) {
      violations.push(`${label}.publishedAt must be a real YYYY-MM-DD date`);
    }
    if (!ANNOUNCEMENT_TYPES.includes(item.type)) {
      violations.push(`${label}.type must be update, important, or news`);
    }
    violations.push(...textViolations(`${label}.title`, item.title));
    violations.push(...textViolations(`${label}.summary`, item.summary));
    if (!Array.isArray(item.body) || item.body.length === 0) {
      violations.push(`${label}.body must be a non-empty string array`);
    } else {
      item.body.forEach((paragraph, paragraphIndex) => {
        violations.push(...textViolations(`${label}.body[${paragraphIndex}]`, paragraph));
      });
    }
  });

  return violations;
}

export function compareAnnouncementsNewestFirst(left: Announcement, right: Announcement): number {
  if (left.publishedAt !== right.publishedAt) {
    return left.publishedAt < right.publishedAt ? 1 : -1;
  }
  if (left.id === right.id) {
    return 0;
  }
  return left.id < right.id ? 1 : -1;
}

export function listAnnouncementsNewestFirst(): readonly Announcement[] {
  return [...announcements].sort(compareAnnouncementsNewestFirst);
}

export function getAnnouncement(id: string): Announcement | undefined {
  return announcements.find((item) => item.id === id);
}

export function formatAnnouncementDate(publishedAt: string): string {
  const match = DATE_PATTERN.exec(publishedAt);
  if (!match || !isIsoDate(publishedAt)) {
    throw new Error(`Invalid announcement date: ${publishedAt}`);
  }
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`;
}

export function buildUpdatesFeed(): UpdatesFeed {
  return {
    schemaVersion: UPDATES_SCHEMA_VERSION,
    items: listAnnouncementsNewestFirst().map((item) => ({
      id: item.id,
      publishedAt: item.publishedAt,
      type: item.type,
      title: item.title,
      summary: item.summary,
      body: [...item.body],
    })),
  };
}

function textViolations(label: string, value: string): string[] {
  if (typeof value !== "string" || value.trim().length === 0) {
    return [`${label} must be a non-empty string`];
  }
  const violations: string[] = [];
  if (MARKUP_PATTERN.test(value)) {
    violations.push(`${label} must not contain HTML or script`);
  }
  if (EXTERNAL_URL_PATTERN.test(value)) {
    violations.push(`${label} must not contain an external URL`);
  }
  return violations;
}

function isIsoDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

const sourceViolations = findAnnouncementViolations(announcements);
if (sourceViolations.length > 0) {
  throw new Error(`Invalid announcements:\n${sourceViolations.join("\n")}`);
}
