# STAMU Evidence 公式Web統合候補 — 非公開
基点 main b2926960b8caa6c198baa2158d9814c66f2f698c（retalk-development/retalk-official-web）
v4の検索設計（50本、39主要タグ＋病期3、詳細485）をネイティブNext.jsルートに移植。
`/evidence/`、`/evidence/ste-pXX`、`/evidence/topics/{prognosis,naming,auditory-comprehension,reading-writing,repetition,treatment,assessment}`。
各トピックは原著索引で3本以上ある場合のみ生成。検索フィルタ組合せごとの網羅的URLは作らない。全記事への実リンク、関連記事、原著ライセンス、個別canonical/metadata、公開時にのみArticle JSON-LDとsitemap登録。
既存サイトのトップ・SEO・GA4・App本体・Netlify設定は変えない。/for-stのみEvidenceリンクを条件付き追加。
通常ビルドには空の承認済みデータのみ。候補データはこのパッケージには含まない。
ローカル試験では本人限定の原稿・索引を .evidence-private/articles.json と search.json に置き
STAMU_EVIDENCE_LOCAL_PREVIEW=1 npm run build
とする（CI/Netlify/Vercelコンテキストでプレビューを禁止）。noindexはアクセス制限の代替ではない。必ずローカル環境だけで使い、プレビュー出力を公にデプロイしない。
一般公開は人による50本の臨床確認、権利確認、実際の承認ID・public_approval=true・実公開日を指定し承認済み原稿だけを evidence-release/approved.json に格納する別工程。公開repoへpushする前に確認。
publish allowlistから検索索引の件数を再計算し、内部レビューや未承認原稿はクライアントに渡さない。
現時点ではGA4・人気/閲覧/反応集計・メール購読・アンケート未実装、個人情報収集なし。
SEO一次資料: https://developers.google.com/search/docs/essentials ; https://developers.google.com/search/docs/crawling-indexing/links-crawlable ; https://developers.google.com/crawling/docs/faceted-navigation ; https://developers.google.com/search/docs/appearance/structured-data/article

2026-12-24 01時台の統合版ブラウザ検証: Chromium 158 / Playwright、390pxと1440pxで50件→呼称26件→慢性期10件、解除50件、SFA2件、個別記事の方法・結果・限界と予後9件のテーマページ、横あふれなし、JS pageerrorなし。初回は記事から戻ると検索語が失われたため、同一タブのsessionStorageで復元し再試験合格。フィルタのアクセシブル名称も追加。実機Safari/VoiceOverは未検証。追加課金、外部公開なし。

初回リリース候補（2026-12-24）：運営者による内容・公開承認済みの50記事のみを収録。公開原稿と検索索引の必要項目だけを選択し、監査・保留・未承認原稿を含めない。原著に記載された著作権表示も、収集済みの20記事について表示。公開承認は個々の論文の独立した専門家査読を意味しない。
Production相当 CONTEXT=production で82ページの生成、50/50 canonical/index/DOI/原著・ライセンス/Article構造化データ、7テーマ、58件のEvidence sitemap URL、既存ST向けページの導線を検証。11自動テスト合格、lint既存警告1。実際に公開する前にNetlify無料枠とデプロイ対象を確認する。実公開日が変更になる場合は approved.json の publication_date を実際の日付に修正して再ビルドする。

## 2026-12-25 337文献版
運営者は20:16 JSTに追加137件の本番公開を明示承認。初回50件と追加150件のファイル内容・初回公開日を維持し、合計337件（国内関連51／海外・国際286）の確定集合のみを公開対象とする。追加文献の公開データは `evidence-release/release-337.json`、全体バイトピン・承認スコープ・個別行・原著・CC BY 4.0・8軸索引の照合は `scripts/release-337.mjs`。変更された原稿、未承認行、追加・欠落・重複・未知の地域はビルド停止。監査台帳・保留原稿はこのリポジトリに配置しない。
本人限定プレビューで390/1440px枠、検索・国内絞込・並べ替え・追加表示・記事閲覧・戻りの条件/スクロール/フォーカス復元、未認証の直接URL遮断を確認。本番相当ビルドで345 Evidenceルート canonical/index/sitemap、337 Article JSON-LD、既刊日付維持、351 HTTP 200と未知ID404、本文/出典照合および監査情報非公開を検証。自動テスト16合格、3旧非公開fixtureは対象外。実機Safari/VoiceOverは未検証。公開中の他ページ・Netlify設定・SNS・アプリ本体は変更しない。実際の公開確認はデプロイ後に別途記録する。

## 2026-12-29 — approved expansion: 500 research introductions + 600 domestic DOI guides

- Owner approved production reflection at 01:00 JST on 2026-12-29. Existing 337 research introductions and historical publication dates retained; 163 independently authored CC BY research introductions added (158 CC BY 4.0; 5 CC BY 3.0).
- Domestic bibliographic guides: 600 distinct DOIs in the owner-reviewed preview. JST response as confirmed by the site owner permits submitted free-service usage (bibliography, DOI links, independent search tags); direct article URLs, abstract/full-text reproduction and research summaries are excluded. Reconsult JST before monetization or operating-model changes. 600/600 JaLC records checked; no registered correction/retraction match in JaLC/Crossref. Publisher individual correction panels were not checked for every guide. Five missing coauthor sets corrected; eight official Japanese author representations normalized.
- 1100 unique DOIs; domestic-related 654, international 446. Guides are separate bibliography-only records, not research-introduction pages; 500 article routes only. Research-only scientific design classification; all/library-type search, tag facets, favorites and manually marked read status stored only in the reader browser.
- Provisional recommended order from the private preview is not enabled in production: ranking evidence is incomplete. Existing relevance/new/old/title ordering retained.
- Locked exact release files, fail-closed schema/index/data validation, prior release gates retained. No trial scores or private review metadata are emitted.
- Deploy only after confirming STAMU Netlify free-credit headroom and hosted build/preview. Do not enable billing or change hosting settings. Production deployment status is tracked separately from this source change.
