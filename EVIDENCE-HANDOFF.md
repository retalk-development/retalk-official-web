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
