import { NextRequest, NextResponse } from "next/server";
import { getInnertube } from "@/lib/youtube";

export const dynamic = "force-dynamic";

// In-memory LRU-like cache for resolved direct stream URLs (valid for 3 hours, max 1000 entries)
const MAX_CACHE_ENTRIES = 1000;
const urlCache = new Map<string, { url: string; expires: number }>();

function setCachedUrl(id: string, url: string) {
  if (urlCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = urlCache.keys().next().value;
    if (oldestKey) urlCache.delete(oldestKey);
  }
  urlCache.set(id, { url, expires: Date.now() + 3 * 3600 * 1000 });
}

async function getStreamingInfo(yt: any, id: string) {
  try {
    // 1. VISIONOS client: fastest, cleanest direct audio without BotGuard
    const visionPromise = yt.getBasicInfo(id, { client: "VISIONOS" }).catch(() => null);

    // Fast 700ms window for VISIONOS
    const fastVision = await Promise.race([
      visionPromise,
      new Promise((res) => setTimeout(() => res(null), 700)),
    ]);

    if (fastVision?.streaming_data) {
      return fastVision;
    }

    // 2. Race VISIONOS and IOS in parallel if VISIONOS is slow or misses
    const iosPromise = yt.getBasicInfo(id, { client: "IOS" }).catch(() => null);
    const results = await Promise.allSettled([visionPromise, iosPromise]);

    for (const r of results) {
      if (r.status === "fulfilled" && r.value?.streaming_data) {
        return r.value;
      }
    }

    // 3. Fallback: Default client
    return await yt.getBasicInfo(id).catch(() => null);
  } catch {
    return null;
  }
}

async function resolveAudioUrl(id: string): Promise<string | null> {
  const cached = urlCache.get(id);
  if (cached && Date.now() < cached.expires) {
    return cached.url;
  }

  const yt = await getInnertube();
  const info = await getStreamingInfo(yt, id);
  if (!info || !info.streaming_data) return null;

  let format: any = null;
  try {
    format = info.chooseFormat({ type: "audio", quality: "best" });
  } catch {
    return null;
  }
  if (!format) return null;

  let directUrl: string | null = null;
  if (format.url) {
    directUrl = format.url;
  } else if (typeof format.decipher === "function") {
    directUrl = await format.decipher(yt.session.player).catch(() => null);
  }

  if (directUrl && directUrl.startsWith("http")) {
    setCachedUrl(id, directUrl);
    return directUrl;
  }

  return null;
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing video ID" }, { status: 400 });
  }

  const isWarmup = req.nextUrl.searchParams.get("action") === "resolve";

  let directUrl: string | null = null;
  try {
    directUrl = await resolveAudioUrl(id);
  } catch (err) {
    console.error("Audio format resolution error:", err);
  }

  if (!directUrl) {
    return NextResponse.json({ error: "No audio format found" }, { status: 404 });
  }

  // Pre-warming endpoint: resolves and caches the stream URL without piping bytes
  if (isWarmup) {
    return NextResponse.json(
      { success: true, id, warmed: true },
      {
        headers: {
          "Cache-Control": "private, max-age=7200, stale-while-revalidate=86400",
        },
      }
    );
  }

  const rangeHeader = req.headers.get("range");

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(directUrl, {
      headers: rangeHeader ? { Range: rangeHeader } : {},
    });
  } catch (err) {
    console.error("Upstream audio fetch failed:", err);
    return NextResponse.json(
      { error: "Upstream audio fetch failed" },
      { status: 502 }
    );
  }

  if (!upstreamRes.ok && upstreamRes.status !== 206) {
    urlCache.delete(id);
    return NextResponse.json(
      { error: "Upstream audio fetch failed" },
      { status: 502 }
    );
  }

  const headers = new Headers();
  const contentType = upstreamRes.headers.get("content-type") || "audio/mp4";
  const contentLength = upstreamRes.headers.get("content-length");
  const contentRange = upstreamRes.headers.get("content-range");
  const cacheControl =
    upstreamRes.headers.get("cache-control") ||
    "public, max-age=14400, stale-while-revalidate=86400";

  headers.set("Content-Type", contentType);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", cacheControl);

  if (contentLength) headers.set("Content-Length", contentLength);
  if (contentRange) headers.set("Content-Range", contentRange);

  return new NextResponse(upstreamRes.body, {
    status: upstreamRes.status,
    headers,
  });
}

export async function HEAD(req: NextRequest) {
  return GET(req);
}

