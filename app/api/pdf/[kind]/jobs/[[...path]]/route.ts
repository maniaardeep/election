// Browser -> Next.js -> FastAPI. API key सिर्फ server पर रहती है।
import type { NextRequest } from "next/server";

const API = process.env.PDF_API_URL ?? "http://127.0.0.1:8889";
const KEY = process.env.PDF_API_KEY ?? "";

type Ctx = { params: Promise<{ kind: string; path?: string[] }> };

async function proxy(req: NextRequest, { params }: Ctx) {
  // ज़रूरी: यहाँ अपना login/session check लगाएँ, वरना कोई भी upload/download कर सकेगा

  const { kind, path = [] } = await params;
  const valid =
    (kind === "assembly" || kind === "corporation") &&
    (path.length === 0 ||
      (/^[0-9a-f]{32}$/.test(path[0]) &&
        (path.length === 1 || (path.length === 2 && path[1] === "download"))));
  if (!valid) return Response.json({ detail: "Not found" }, { status: 404 });

  const headers = new Headers({ "x-api-key": KEY });
  for (const h of ["content-type", "content-length"]) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }

  try {
    // body को stream करते हैं, बड़ी PDF memory में नहीं भरती
    const res = await fetch(`${API}/api/${[kind, "jobs", ...path].join("/")}`, {
      method: req.method,
      headers,
      body: req.method === "POST" ? req.body : undefined,
      duplex: "half",
      cache: "no-store",
    } as RequestInit & { duplex: "half" });

    const out = new Headers();
    for (const h of ["content-type", "content-length", "content-disposition"]) {
      const v = res.headers.get(h);
      if (v) out.set(h, v);
    }
    return new Response(res.body, { status: res.status, headers: out });
  } catch {
    return Response.json({ detail: "PDF server से connection नहीं हुआ" }, { status: 502 });
  }
}

export { proxy as GET, proxy as POST, proxy as DELETE };
