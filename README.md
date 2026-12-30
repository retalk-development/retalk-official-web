# STAMU Aphasia Official Website

STAMU Aphasia公式Webサイトです。Nativeアプリとは独立したNext.js repositoryとして管理します。

## Development

```bash
npm install
npm run dev
```

標準の検証:

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment variables

No environment variable is required for local development. Canonical URLs, Open Graph metadata, sitemap, robots, and JSON-LD resolve as follows:

1. `NEXT_PUBLIC_SITE_URL` when explicitly set
2. Netlify Deploy Preview / branch deploy: `DEPLOY_PRIME_URL` (or `DEPLOY_URL`)
3. Netlify production: `https://stamu.jp` (`CONTEXT=production`)
4. Vercel: `VERCEL_PROJECT_PRODUCTION_URL`
5. Local development: `http://localhost:3000`

`https://retalk-app.com` and `https://www.retalk-app.com` stay attached to the same Netlify site. After `stamu.jp` is the primary domain, Netlify 301-redirects those hosts to `https://stamu.jp` and keeps the path. Do not remove `retalk-app.com` from the site. `https://www.stamu.jp` should redirect to the apex the same way. If `NEXT_PUBLIC_SITE_URL` is set in Netlify, it must be `https://stamu.jp` or unset, because that variable overrides the production origin above.

## Current public version

STAMU Aphasia Ver.1.4.2（2026-12-28 12:29:14 JST、Japan iTunes Lookup照合）。AAC「伝える」「聞く」を公開。公式サイトとアプリ共通のお知らせは `src/data/announcements.ts` から配信し、研究モードは引き続き試験提供です。

## Final App Store URL

`siteConfig.appStoreUrl` in `src/config/site.ts` is set to the official App Store page:
`https://apps.apple.com/app/stamu-aphasia/id6814539319`

## Contact destination

The current public contact address remains `retalk.app.info@gmail.com` until the planned post-release migration to a STAMU-branded address.

## Product screenshots

製品画面は `public/product/` に置き、参照先は `src/data/product-screens.ts` に集約しています。差し替え時は同名ファイルを置き換えるか、このmappingのみを更新してください。

`launch-screen.jpg` と `patient-home-bottom.jpg` は Native Preview DEVICE PASS 済みの正式スクリーンショットに同期済みです。

## Brand icon status

`favicon.ico` / `icon.png` / `apple-icon.png` は公式 STAMU | Aphasia wordmark から STAMU 部分のみを切り出し、白地・navy STAMU の正方形アイコンとして配置しています（Aphasia 表記・旧 Re:Talk シンボルなし）。

## Remaining release inputs

- post-release contact email migration to a STAMU-branded address (current: `retalk.app.info@gmail.com`)
