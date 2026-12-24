import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";
import path from "node:path";
// Direct next build must not bypass the release admission gate.
execFileSync(process.execPath,[path.resolve(process.cwd(),"scripts/prepare-evidence.mjs")],{stdio:"inherit"});

const nextConfig: NextConfig = {
  ...(process.env.STAMU_EVIDENCE_LOCAL_PREVIEW==="1"?{async headers(){return [{source:"/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"},{key:"Cache-Control",value:"private, no-store"}]}]}}:{}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
