"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AppStoreCta } from "@/components/AppStoreCta";
import { FAQAccordion } from "@/components/FAQAccordion";
import {
  analysisDemoVideoSrc,
  homeAssets,
  type HomeImage,
} from "@/data/home-assets";
import { ExpandableScreen, ScreenLightbox } from "./ScreenLightbox";
import styles from "./home-renewal.module.css";

const practiceViews = [
  {
    id: "question",
    label: "練習画面",
    image: homeAssets.trainingQuestion,
    caption: "ことばを聞いて、合う絵を選びます。同じ音声をもう一度聞くこともできます。",
    crop: "practice" as const,
  },
  {
    id: "categories",
    label: "課題選び",
    image: homeAssets.trainingCategories,
    caption: "練習するカテゴリを選びます。単語や文章など、目的に合わせて選べます。",
    crop: "none" as const,
  },
  {
    id: "settings",
    label: "設定",
    image: homeAssets.trainingSettings,
    caption: "問題の数や、答えの選択肢の数を変えられます。",
    crop: "none" as const,
  },
] as const;

const recordViews = [
  {
    id: "result",
    label: "訓練結果",
    image: homeAssets.trainingResult,
    caption: "画面例では、5問中5問できました。同じ課題を続けて練習できます。",
    crop: "record" as const,
  },
  {
    id: "record",
    label: "利用者記録",
    image: homeAssets.patientRecord,
    caption: "練習した回数や最後に練習した日を確認できます。カテゴリごとに記録が残ります。",
    crop: "none" as const,
  },
  {
    id: "trend",
    label: "正答率の記録",
    image: homeAssets.patientTrend,
    caption: "課題ごとの最近10回の正答率と練習履歴を振り返れます。",
    crop: "none" as const,
  },
] as const;

const analysisViews = [
  {
    id: "condition",
    label: "条件別分析",
    image: homeAssets.stMoraComparison,
    caption: "高頻度語に絞り、モーラ数別の正答率を比較した例です。",
  },
  {
    id: "vocabulary",
    label: "語彙分析",
    image: homeAssets.vocabularyAnalysis,
    caption: "ことばごとの初回正答率と回答数を確認した例です。",
  },
] as const;

type NoticeItem = {
  id: string;
  publishedAt: string;
  dateLabel: string;
  typeLabel: string;
  title: string;
};

function SwitchBar({
  label,
  items,
  activeId,
  onChange,
  tone = "light",
}: {
  label: string;
  items: readonly { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
  tone?: "light" | "dark";
}) {
  return (
    <div className={`${styles.switch} ${tone === "dark" ? styles.switchDark : ""}`} aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === activeId}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function HomeRenewal({ notices }: { notices: readonly NoticeItem[] }) {
  const [practiceId, setPracticeId] = useState<(typeof practiceViews)[number]["id"]>("question");
  const [recordId, setRecordId] = useState<(typeof recordViews)[number]["id"]>("result");
  const [analysisId, setAnalysisId] = useState<(typeof analysisViews)[number]["id"]>("condition");
  const [guideId, setGuideId] = useState<"family" | "st">("family");
  const [lightbox, setLightbox] = useState<HomeImage | null>(null);

  const practice = useMemo(
    () => practiceViews.find((item) => item.id === practiceId) ?? practiceViews[0],
    [practiceId],
  );
  const record = useMemo(
    () => recordViews.find((item) => item.id === recordId) ?? recordViews[0],
    [recordId],
  );
  const analysis = useMemo(
    () => analysisViews.find((item) => item.id === analysisId) ?? analysisViews[0],
    [analysisId],
  );

  return (
    <div className={styles.page}>
      <main id="main" className={styles.main} tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.intro}>
            <p className={styles.kicker}>失語症のある方のための無料アプリ</p>
            <h1 id="hero-title">
              ことばの練習を、
              <br />
              <span>
                もっと身近に
                <svg aria-hidden="true" viewBox="0 0 360 20" preserveAspectRatio="none">
                  <path d="M3 16Q130 -7 354 9Q365 11 350 14Q180 7 5 20Z" fill="#E5BE9F" />
                </svg>
              </span>
              。
            </h1>
            <p className={styles.heroLead}>
              自宅での自主練習、日常のコミュニケーションから、言語聴覚士による記録・振り返りまで。STAMU Aphasiaは無料で使えるアプリです。
            </p>
            <div className={styles.store}>
              <AppStoreCta prominent />
              <p>
                iPhone・iPad 対応
                <br />
                <strong>無料</strong>で使えます
              </p>
            </div>
            <nav className={styles.jumpNav} aria-label="目的の情報へ移動">
              <a href="#guide">練習の始め方</a>
              <a href="#st">言語聴覚士の方へ</a>
              <Link className={styles.evidenceJump} href="/evidence">論文・研究を探す</Link>
            </nav>
          </div>
          <div className={styles.scene}>
            <Image
              className={styles.paint}
              src={homeAssets.heroIllustration.src}
              alt={homeAssets.heroIllustration.alt}
              width={homeAssets.heroIllustration.width}
              height={homeAssets.heroIllustration.height}
              priority
              sizes="(max-width: 760px) 92vw, 46vw"
            />
            <div className={styles.phone}>
              <Image
                src={homeAssets.trainingQuestion.src}
                alt={homeAssets.trainingQuestion.alt}
                width={homeAssets.trainingQuestion.width}
                height={homeAssets.trainingQuestion.height}
                priority
                sizes="(max-width: 760px) 28vw, 14vw"
              />
            </div>
          </div>
        </section>

        <svg className={styles.wave} viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 37 C360 -44 830 121 1440 15V90H0Z" fill="#EAF2FA" />
        </svg>

        <section className={`${styles.mint} ${styles.practice}`} id="practice" aria-labelledby="practice-title">
          <div className={`${styles.row} ${styles.gallery}`}>
            <div className={styles.copy}>
              <p className={styles.label}>自主練習</p>
              <h2 id="practice-title">
                <em>29</em>の訓練課題から
                <br />
                選べます。
              </h2>
              <p>聞く、読む、話す、書く。6つのカテゴリから、その方に合う練習を選べます。問題の数や選択肢、練習することばも調整できます。</p>
              <SwitchBar
                label="自主練習の画面切り替え"
                items={practiceViews}
                activeId={practice.id}
                onChange={(id) => setPracticeId(id as typeof practiceId)}
              />
              <p className={styles.caption} aria-live="polite">{practice.caption}</p>
            </div>
            <ExpandableScreen
              image={practice.image}
              crop={practice.crop}
              onExpand={setLightbox}
            />
          </div>
        </section>

        <section className={`${styles.row} ${styles.gallery} ${styles.record}`} id="record" aria-labelledby="record-title">
          <div className={styles.copy}>
            <p className={styles.label}>練習の記録</p>
            <h2 id="record-title">
              今日の結果も、
              <br />
              これまでの練習も。
            </h2>
            <p>練習が終わると、何問できたかがわかります。利用者ごとに履歴が残るので、ご家族と一緒に、練習した課題や正答率を振り返れます。</p>
            <SwitchBar
              label="練習記録の画面切り替え"
              items={recordViews}
              activeId={record.id}
              onChange={(id) => setRecordId(id as typeof recordId)}
            />
            <p className={styles.caption} aria-live="polite">{record.caption}</p>
            <p className={styles.demoNote}>画面は架空のデモデータによる表示例です。</p>
          </div>
          <ExpandableScreen image={record.image} crop={record.crop} onExpand={setLightbox} />
        </section>

        <section className={styles.st} id="st" aria-labelledby="st-title">
          <div className={`${styles.row} ${styles.stRow}`}>
            <div>
              <p className={styles.label}>言語聴覚士の方へ</p>
              <h2 id="st-title">
                課題ごとの正答率と、
                <br />
                反応時間や語彙の傾向を
                <br />
                確認できます。
              </h2>
              <p>STダッシュボードでは、期間を選んで練習の回数や問題数を確認できます。課題別の成績を、訓練条件や語の属性ごとに見比べられます。</p>
              <figure className={styles.chartFigure}>
                <h3 className={styles.graphTitle}>正答率の推移</h3>
                <ExpandableScreen
                  image={homeAssets.stChartDetail}
                  fullImage={homeAssets.stChartFull}
                  onExpand={setLightbox}
                />
                <figcaption>
                  デモデータによる課題分析の表示例（横にスクロールできるグラフの一部）。縦軸は正答率（％）、横軸は実施日・時刻です。治療効果を示すものではありません。
                </figcaption>
              </figure>
            </div>
            <div className={styles.dashboardCol}>
              <ExpandableScreen image={homeAssets.stDashboard} onExpand={setLightbox} />
              <p className={styles.demoNote}>画面は架空のデモデータによる表示例です。端末ごとに利用者・集計期間が異なります。</p>
            </div>
          </div>

          <div className={styles.clinical}>
            <div className={styles.analysisShowcase}>
              <div>
                <h3>
                  条件やことばから、
                  <br />
                  練習を振り返る。
                </h3>
                <p>語の長さなどの条件で成績を比較したり、ことばごとの回答を確認したりできます。反応時間の推移も分析できます。</p>
                <SwitchBar
                  label="分析画面の切り替え"
                  items={analysisViews}
                  activeId={analysis.id}
                  onChange={(id) => setAnalysisId(id as typeof analysisId)}
                  tone="dark"
                />
                <p className={styles.caption} aria-live="polite">{analysis.caption}</p>
                <p className={styles.demoNote}>画面は架空のデモデータによる表示例です。条件間の差は治療効果や難易度の因果関係を示しません。</p>
              </div>
              <ExpandableScreen
                image={analysis.image}
                className={analysis.id === "vocabulary" ? styles.vocabularyScreen : styles.analysisScreen}
                onExpand={setLightbox}
              />
            </div>

            <details className={styles.details}>
              <summary>評価・リハビリ記録とデータ移行</summary>
              <p>基本情報・臨床情報の管理、STAMU導入判定、SLTA・RCPMなどの評価記録に対応しています。リハビリ記録をSOAP形式で整理し、カルテ用テキストを作成できます。自主練習データと臨床データには、それぞれ移行機能があります。</p>
            </details>
            <details
              className={styles.details}
              onToggle={(event) => {
                if (!event.currentTarget.open) {
                  event.currentTarget.querySelector("video")?.pause();
                }
              }}
            >
              <summary>分析画面の操作を見る（約20秒）</summary>
              <video
                className={styles.demoVideo}
                controls
                playsInline
                preload="none"
                poster={homeAssets.analysisPoster.src}
              >
                <source src={analysisDemoVideoSrc} type="video/mp4" />
              </video>
              <p className={styles.demoNote}>音声なしの操作例。デモデータを使い、条件比較・正答率・反応時間を切り替えています。</p>
            </details>
            <Link className={styles.stLink} href="/for-st">言語聴覚士向けの機能を詳しく見る</Link>
          </div>
        </section>

        <section className={`${styles.row} ${styles.guide}`} id="guide" aria-labelledby="guide-title">
          <div>
            <p className={styles.label}>使い方</p>
            <h2 id="guide-title">練習の始め方</h2>
            <SwitchBar
              label="使い方の対象切り替え"
              items={[
                { id: "family", label: "ご本人・ご家族" },
                { id: "st", label: "言語聴覚士" },
              ]}
              activeId={guideId}
              onChange={(id) => setGuideId(id as typeof guideId)}
            />
            {guideId === "family" ? (
              <div className={styles.steps}>
                <ol>
                  <li>App Storeからダウンロードします。</li>
                  <li>利用者を登録します。</li>
                  <li>課題を選び、問題の数などを決めます。</li>
                  <li>自分のペースで練習します。</li>
                  <li>結果や練習の履歴を見ます。</li>
                </ol>
                <Link href="/features#self-practice">自主練習の画面と設定を見る</Link>
              </div>
            ) : (
              <div className={styles.steps}>
                <ol>
                  <li>利用者を選び、リハビリを始めます。</li>
                  <li>その方に合う課題で訓練します。</li>
                  <li>成績とリハビリ記録を確認します。</li>
                  <li>課題ごとに結果や経過を分析します。</li>
                </ol>
                <Link href="/for-st#dashboard">支援ダッシュボードの見方を確認する</Link>
              </div>
            )}
          </div>
          <Image
            className={styles.guideArt}
            src={guideId === "family" ? homeAssets.familyIllustration.src : homeAssets.stIllustration.src}
            alt={guideId === "family" ? homeAssets.familyIllustration.alt : homeAssets.stIllustration.alt}
            width={guideId === "family" ? homeAssets.familyIllustration.width : homeAssets.stIllustration.width}
            height={guideId === "family" ? homeAssets.familyIllustration.height : homeAssets.stIllustration.height}
            sizes="(max-width: 760px) 88vw, 40vw"
          />
        </section>

        <section className={styles.safe} id="safe" aria-labelledby="safe-title">
          <div className={`${styles.row} ${styles.safeRow}`}>
            <h2 id="safe-title">
              安心して
              <br />
              使うために
            </h2>
            <div>
              <div className={styles.safetyItem}>
                <h3>データの保存先</h3>
                <p>患者情報や臨床情報は、原則として端末内に保存します。STAMU独自の患者データ同期用クラウドはありません。お知らせの取得などで通信を行います。</p>
              </div>
              <div className={styles.safetyItem}>
                <h3>医療上の判断と記録</h3>
                <p>このアプリは診断、予後予測、治療判断を行いません。電子カルテの代わりにはなりません。表示されるリハビリ時間は推定値で、診療報酬上の実施時間を証明するものではありません。</p>
                <Link href="/safety">安全性とデータの扱いを確認する</Link>
              </div>
              <div className={styles.safetyItem}>
                <h3>研究モード（試験提供）</h3>
                <p>研究用の訓練・評価・設定・履歴とCSVの書き出しを試せます。研究用途での妥当性や動作は保証されていません。</p>
                <Link href="/for-st#research-mode">研究モードの詳細</Link>
              </div>
            </div>
          </div>
        </section>

        {notices.length > 0 ? (
          <section className={styles.news} id="news" aria-labelledby="news-title">
            <div className={styles.newsInner}>
              <div className={styles.newsHead}>
                <h2 id="news-title">お知らせ</h2>
                <Link href="/news">一覧を見る</Link>
              </div>
              <ul>
                {notices.map((item) => (
                  <li key={item.id}>
                    <Link href={`/news/${item.id}`}>
                      <span className={styles.newsMeta}>
                        <time dateTime={item.publishedAt}>{item.dateLabel}</time>
                        <span>{item.typeLabel}</span>
                      </span>
                      <span className={styles.newsTitle}>{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className={styles.faq} id="faq" aria-labelledby="faq-title">
          <div className={styles.faqInner}>
            <div>
              <p className={styles.label}>FAQ</p>
              <h2 id="faq-title">よくあるご質問</h2>
              <p>料金、対応端末、患者情報の扱いなど、よくいただく質問をまとめました。</p>
              <Link href="/faq">FAQをすべて見る</Link>
            </div>
            <FAQAccordion />
          </div>
        </section>

        <section className={`${styles.mint} ${styles.download}`} id="download" aria-labelledby="download-title">
          <Image
            className={styles.downloadLogo}
            src="/brand/stamu-aphasia-wordmark.png"
            alt="STAMU Aphasia"
            width={1168}
            height={439}
          />
          <h2 id="download-title">ことばのリハビリを、もっと日常へ。</h2>
          <div className={styles.store}>
            <AppStoreCta />
            <p>
              iPhone・iPad 対応
              <br />
              <strong>無料</strong>で使えます
            </p>
          </div>
          <p>Android版は未公開です。</p>
        </section>
      </main>
      <ScreenLightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
