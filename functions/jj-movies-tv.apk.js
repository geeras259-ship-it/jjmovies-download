export async function onRequestGet(context) {
  const tvApkUrl = context.env.TV_APK_DOWNLOAD_URL;
  if (!tvApkUrl) {
    return new Response("TV APK not configured", { status: 404 });
  }

  const res = await fetch(tvApkUrl, { redirect: "follow" });
  if (!res.ok) {
    return new Response("Download unavailable", { status: 502 });
  }

  const headers = {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": 'attachment; filename="jj-movies-tv.apk"',
    "Cache-Control": "no-store"
  };
  const len = res.headers.get("content-length");
  if (len) headers["Content-Length"] = len;

  return new Response(res.body, { status: 200, headers });
}
