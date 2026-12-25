// The selected, matching facets belong on every result card, ahead of
// ordinary discovery chips. Never imply a non-matching facet belongs to a row.
export function selectCardFacets(facets, recordId, selectedIds=[]) {
 const matching=facets.filter(f=>f.record_ids.includes(recordId));
 const active=selectedIds.map(id=>matching.find(f=>f.id===id)).filter(Boolean);
 const uniqueActive=[...new Map(active.map(f=>[f.id,f])).values()];
 const selected=new Set(uniqueActive.map(f=>f.id));
 const applicable=matching.filter(f=>f.section!=="病期"&&!selected.has(f.id));
 const ordinary=[
  ...applicable.filter(f=>f.axis==="interventions").slice(0,1),
  ...applicable.filter(f=>f.axis==="language_functions").slice(0,2),
  ...applicable.filter(f=>["symptoms_errors","prognosis_recovery","assessment"].includes(f.axis)).slice(0,1),
 ];
 // The usual four-chip visual limit does not hide an active match, even
 // with more than four selected/matching facets.
 return [...uniqueActive,...ordinary.slice(0,Math.max(0,4-uniqueActive.length))];
}
