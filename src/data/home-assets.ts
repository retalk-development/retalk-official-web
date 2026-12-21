export type HomeImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

const image = (
  src: string,
  alt: string,
  width: number,
  height: number,
): HomeImage => ({ src, alt, width, height });

export const homeAssets = {
  heroIllustration: image(
    "/home/illustrations/home-practice.webp",
    "自宅でタブレットを使って自主練習に取り組む男性",
    1440,
    960,
  ),
  familyIllustration: image(
    "/home/illustrations/family-practice.webp",
    "家族と一緒にタブレットで練習する様子",
    1448,
    1086,
  ),
  stIllustration: image(
    "/home/illustrations/st-assisted-practice.webp",
    "言語聴覚士と一緒に訓練する様子",
    1440,
    1080,
  ),
  trainingQuestion: image(
    "/home/iphone/training-word-comprehension.webp",
    "音声を聞いて、桜・えび・ねぎ・口の絵から選ぶ練習画面",
    828,
    1702,
  ),
  trainingCategories: image(
    "/home/iphone/training-categories.webp",
    "練習するカテゴリを選ぶ画面",
    828,
    1702,
  ),
  trainingSettings: image(
    "/home/iphone/training-settings.webp",
    "問題の数や答えの選択肢の数を変える設定画面",
    828,
    1702,
  ),
  trainingResult: image(
    "/home/iphone/training-result.webp",
    "訓練結果の例。5問中5問正解",
    828,
    1702,
  ),
  patientRecord: image(
    "/home/iphone/patient-record.webp",
    "練習した回数や最後に練習した日を確認する利用者記録",
    828,
    1702,
  ),
  patientTrend: image(
    "/home/iphone/patient-accuracy-trend.webp",
    "課題ごとの最近10回の正答率と練習履歴",
    828,
    1702,
  ),
  stDashboard: image(
    "/home/ipad/st-dashboard-overview.webp",
    "iPadで1か月の利用状況を表示した例（架空のデモデータ）",
    1440,
    1880,
  ),
  stChartDetail: image(
    "/home/ipad/st-accuracy-chart-detail.webp",
    "課題分析の正答率の推移。途中で下がり、再び上がる折れ線",
    1440,
    401,
  ),
  stChartFull: image(
    "/home/ipad/st-accuracy-trend.webp",
    "課題分析の正答率推移を含む全画面（架空のデモデータ）",
    1440,
    1880,
  ),
  stMoraComparison: image(
    "/home/ipad/st-mora-comparison.webp",
    "高頻度語に絞ったモーラ数別正答率の比較（デモデータ）",
    1440,
    1880,
  ),
  vocabularyAnalysis: image(
    "/home/iphone/vocabulary-analysis.webp",
    "語ごとの初回正答率と回答数（デモデータ）",
    828,
    1702,
  ),
  analysisPoster: image(
    "/home/video/ipad-st-analysis-poster.webp",
    "分析画面の操作例の静止画",
    1440,
    1880,
  ),
} as const;

export const analysisDemoVideoSrc = "/home/video/ipad-st-analysis-demo.mp4";
