import type { Metadata } from "next";
import { HomeRenewal } from "@/components/home/HomeRenewal";
import styles from "@/components/home/home-renewal.module.css";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createPageMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import {
  faqPageJsonLd,
  organizationJsonLd,
  softwareApplicationJsonLd,
  websiteJsonLd,
} from "@/config/structured-data";
import {
  announcementTypeLabels,
  formatAnnouncementDate,
  listAnnouncementsNewestFirst,
} from "@/data/announcements";

export const metadata: Metadata = createPageMetadata({
  title: "STAMU Aphasia | 失語症の自主練習を支える無料リハビリアプリ",
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  const notices = listAnnouncementsNewestFirst().slice(0, 2).map((item) => ({
    id: item.id,
    publishedAt: item.publishedAt,
    dateLabel: formatAnnouncementDate(item.publishedAt),
    typeLabel: announcementTypeLabels[item.type],
    title: item.title,
  }));

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">本文へ移動</a>
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={softwareApplicationJsonLd} />
      <JsonLd data={faqPageJsonLd} />
      <SiteHeader />
      <HomeRenewal notices={notices} />
      <SiteFooter />
    </div>
  );
}
