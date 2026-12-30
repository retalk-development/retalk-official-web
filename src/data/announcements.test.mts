import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  type Announcement,
  announcements,
  buildUpdatesFeed,
  compareAnnouncementsNewestFirst,
  findAnnouncementViolations,
  getAnnouncement,
  listAnnouncementsNewestFirst,
} from "./announcements.ts";

const sourceFiles = [
  "src/app/news/page.tsx",
  "src/app/news/[id]/page.tsx",
  "src/app/updates.json/route.ts",
  "src/app/sitemap.ts",
];

test("announcement source matches the updates feed schema", () => {
  const feed = buildUpdatesFeed();
  const serialized = JSON.stringify(feed);
  const parsed = JSON.parse(serialized) as {
    schemaVersion: number;
    items: Announcement[];
  };

  assert.deepEqual(Object.keys(parsed).sort(), ["items", "schemaVersion"]);
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(findAnnouncementViolations(announcements).length, 0);
  assert.deepEqual(
    parsed.items,
    listAnnouncementsNewestFirst().map((item) => ({
      id: item.id,
      publishedAt: item.publishedAt,
      type: item.type,
      title: item.title,
      summary: item.summary,
      body: [...item.body],
    })),
  );
  assert.equal(parsed.items.length, 9);
  assert.equal(parsed.items[0]?.id, "stamu-aphasia-ver-1-4-2-release");
  assert.equal(parsed.items[0]?.publishedAt, "2026-12-30");
  assert.equal(parsed.items[0]?.type, "update");
  assert.equal(parsed.items[0]?.title, "STAMU Aphasia Ver.1.4.2を公開しました");
  assert.match(parsed.items[0]?.body.join(" "), /2026年12月28日/);
  assert.equal(parsed.items[1]?.id, "stamu-aphasia-100-downloads");
  assert.equal(parsed.items[1]?.publishedAt, "2026-12-27");
  assert.equal(parsed.items[1]?.type, "news");
  assert.equal(parsed.items[1]?.title, "STAMU Aphasiaの初回ダウンロード数が100件を突破しました");
  assert.equal(parsed.items.filter((item) => item.id === "stamu-aphasia-100-downloads").length, 1);
  assert.equal(parsed.items[2]?.id, "stamu-evidence-launch");
  assert.equal(parsed.items[2]?.publishedAt, "2026-12-24");
  assert.equal(parsed.items[2]?.type, "news");
  assert.equal(parsed.items[2]?.title, "STAMU Evidenceを公開しました");
  assert.equal(parsed.items[3]?.id, "stamu-aphasia-ver-1-4-1-release");
  assert.equal(parsed.items[3]?.publishedAt, "2026-12-12");
  assert.equal(parsed.items[3]?.type, "update");
  assert.equal(parsed.items[3]?.title, "STAMU Aphasia Ver.1.4.1を公開しました");
  assert.equal(parsed.items[4]?.id, "stamu-aphasia-ver-1-4-release");
  assert.equal(parsed.items[4]?.publishedAt, "2026-11-01");
  assert.equal(parsed.items[4]?.type, "update");
  assert.equal(parsed.items[4]?.title, "STAMU Aphasia Ver.1.4を公開しました");
  assert.equal(parsed.items[5]?.id, "stamu-aphasia-ver-1-3-1-release");
  assert.equal(parsed.items[5]?.publishedAt, "2026-10-22");
  assert.equal(parsed.items[5]?.type, "update");
  assert.equal(parsed.items[5]?.title, "STAMU Aphasia Ver.1.3.1を公開しました");
  assert.equal(parsed.items[6]?.id, "stamu-aphasia-ver-1-3-0-release");
  assert.equal(parsed.items[6]?.publishedAt, "2026-10-17");
  assert.equal(parsed.items[6]?.type, "update");
  assert.equal(parsed.items[6]?.title, "STAMU Aphasia Ver.1.3.0を公開しました");
  assert.equal(parsed.items[7]?.id, "stamu-aphasia-ver-1-2-release");
  assert.equal(parsed.items[7]?.publishedAt, "2026-10-08");
  assert.equal(parsed.items[7]?.type, "update");
  assert.equal(parsed.items[7]?.title, "STAMU Aphasia Ver.1.2をリリースしました");
  assert.equal(parsed.items[8]?.id, "stamu-aphasia-ver-1-0-app-store");
  assert.equal(parsed.items[8]?.publishedAt, "2026-10-03");
  assert.equal(parsed.items[8]?.type, "update");
  assert.doesNotMatch(serialized, /<script|<\/?[a-z][\s\S]*?>|javascript:|https?:\/\/|www\.|mailto:|data:/i);
});

test("announcements are ordered newest first", () => {
  const older: Announcement = {
    id: "older-note",
    publishedAt: "2026-09-01",
    type: "news",
    title: "古いお知らせ",
    summary: "古い要約です。",
    body: ["古い本文です。"],
  };
  const newer: Announcement = {
    id: "newer-note",
    publishedAt: "2026-10-03",
    type: "update",
    title: "新しいお知らせ",
    summary: "新しい要約です。",
    body: ["新しい本文です。"],
  };
  const sameDayLaterId: Announcement = { ...newer, id: "zzz-note" };

  assert.deepEqual(
    [older, newer].sort(compareAnnouncementsNewestFirst).map((item) => item.id),
    ["newer-note", "older-note"],
  );
  assert.deepEqual(
    [newer, sameDayLaterId].sort(compareAnnouncementsNewestFirst).map((item) => item.id),
    ["zzz-note", "newer-note"],
  );
  assert.deepEqual(
    listAnnouncementsNewestFirst().map((item) => item.id),
    [...announcements].sort(compareAnnouncementsNewestFirst).map((item) => item.id),
  );
});

test("unknown announcement ids are absent from the source", () => {
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-4-1-release")?.title, "STAMU Aphasia Ver.1.4.1を公開しました");
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-4-release")?.title, "STAMU Aphasia Ver.1.4を公開しました");
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-3-1-release")?.title, "STAMU Aphasia Ver.1.3.1を公開しました");
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-3-0-release")?.title, "STAMU Aphasia Ver.1.3.0を公開しました");
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-2-release")?.title, "STAMU Aphasia Ver.1.2をリリースしました");
  assert.equal(getAnnouncement("stamu-aphasia-ver-1-0-app-store")?.title, "STAMU Aphasia Ver.1.0 App Store公開");
  assert.equal(getAnnouncement("missing-announcement"), undefined);
});

test("schema rejects markup, script, and external URLs", () => {
  const valid = announcements[0];
  assert.ok(valid);

  assert.deepEqual(
    findAnnouncementViolations([{ ...valid, body: ["<script>alert(1)</script>"] }]),
    ["items[0].body[0] must not contain HTML or script"],
  );
  assert.deepEqual(
    findAnnouncementViolations([{ ...valid, summary: "詳細は https://example.com を参照" }]),
    ["items[0].summary must not contain an external URL"],
  );
  assert.deepEqual(
    findAnnouncementViolations([{ ...valid, title: "詳細は www.example.com を参照" }]),
    ["items[0].title must not contain an external URL"],
  );
  assert.ok(findAnnouncementViolations([{ ...valid, publishedAt: "2026-02-31" }]).length > 0);
  assert.ok(findAnnouncementViolations([{ ...valid, id: "../secret" }]).length > 0);
  assert.ok(findAnnouncementViolations([valid, valid]).some((violation) => violation.includes("duplicates")));
});

test("updates.json is served as UTF-8 JSON", () => {
  const source = readFileSync("src/app/updates.json/route.ts", "utf8");
  assert.match(source, /application\/json;\s*charset=utf-8/);
});

test("news pages and the JSON feed use the announcement source", () => {
  for (const file of sourceFiles) {
    const source = readFileSync(file, "utf8");
    assert.match(source, /@\/data\/announcements/);
    assert.doesNotMatch(source, /publishedAt\s*:/);
    assert.doesNotMatch(source, /schemaVersion\s*:/);
  }
});

test("new Evidence announcement and direct home routes are linked", () => {
  assert.equal(getAnnouncement("stamu-evidence-launch")?.type, "news");
  assert.match(readFileSync("src/components/home/HomeRenewal.tsx", "utf8"), /href="\/evidence">論文・研究を探す/);
  assert.match(readFileSync("src/app/news/[id]/page.tsx", "utf8"), /href="\/evidence">STAMU Evidenceで論文を探す/);
  assert.match(readFileSync("src/config/site.ts", "utf8"), /label: "論文・研究", href: "\/evidence"/);
});
