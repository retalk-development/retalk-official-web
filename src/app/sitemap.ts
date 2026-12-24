import type { MetadataRoute } from "next";
import { publicPages, siteUrl } from "@/config/site";
import {topics,topicPath} from "@/data/evidence/topics";
import {catalog,evidencePublic,evidencePath} from "@/data/evidence/catalog";
import { listAnnouncementsNewestFirst } from "@/data/announcements";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = publicPages.map(({ path, changeFrequency, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency,
    priority,
  }));
  const articles = listAnnouncementsNewestFirst().map((item) => ({
    url: `${siteUrl}/news/${item.id}`,
    changeFrequency: "yearly" as const,
    priority: 0.4,
  }));

  const evidence = evidencePublic ? [{url: siteUrl + "/evidence", changeFrequency: "weekly" as const, priority: 0.8}, ...catalog.articles.map(a=>({url:siteUrl+evidencePath(a.id),lastModified:a.dateModified??catalog.publication_date??undefined,changeFrequency:"monthly" as const,priority:0.6})), ...topics.map(t=>({url:siteUrl+topicPath(t.id),changeFrequency:"weekly" as const,priority:0.7}))] : [];
  return [...pages, ...articles, ...evidence];
}
