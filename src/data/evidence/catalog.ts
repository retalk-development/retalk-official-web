import data from "./catalog.generated.json";
export type EvidenceArticle = {
 datePublished?:string; dateModified?:string; copyright?:string; id:string; title_ja:string; original_title:string; authors:string; year:number; journal:string; region:string; design:string; design_group:string; themes:string[]; lead:string; population:string; procedure:string[]; results:string; discussion:string; clinical:string; limits:string; source:string; doi:string; license_url:string; locator:string; change_notice:string; study_id:string;
};
type RawTag={id:string;axis:string;label:string;aliases:string[];source_labels:string[];record_ids:string[]};
type EvidenceGuide={id:string;type:"guide";title:string;authors:string;year:number;journal:string;volume:string;issue:string;pages:string;region:string;doi:string;themes:string[];tags:Record<string,string[]>};
type SearchRow={type?:"guide";id:string;doi:string;title:string;original_title:string;year:number;region:string;design:string;design_group:string;themes:string[];author:string;study_id:string;tags_by_axis:Record<string,string[]>};
export type EvidenceCatalog={guides?:EvidenceGuide[];searchIndex?:{dictionary:RawTag[];records:SearchRow[]};preview:boolean;publication_date:string|null;articles:EvidenceArticle[];index:{dictionary:RawTag[];records:SearchRow[]}};
export const catalog=data as EvidenceCatalog;
export const evidencePath=(id:string)=>"/evidence/"+id.toLowerCase();
export const getEvidence=(id:string)=>catalog.articles.find(a=>a.id.toLowerCase()===id);
export const evidenceVisible=catalog.articles.length>0;
export const evidencePublic=evidenceVisible&&!catalog.preview;
