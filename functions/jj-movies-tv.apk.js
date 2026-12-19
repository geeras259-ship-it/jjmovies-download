export async function onRequestGet(context) {
  const { env } = context;
  let tvApkUrl = env.TV_APK_DOWNLOAD_URL || "";

  if (env.SUPABASE_URL && env.SUPABASE_KEY) {
    try {
      const base = env.SUPABASE_URL.trim().replace(/\/+$/, "");
      const key = env.SUPABASE_KEY.trim();
      const headers = { apikey: key };
      if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

      const sRes = await fetch(
        `${base}/rest/v1/site_settings?key=eq.tv_app_download_config&select=value`,
        { headers }
      );
      if (sRes.ok) {
        const rows = await sRes.json();
        const url = rows?.[0]?.value?.url?.trim();
        if (url && !url.includes("download.jjmovies.dpdns.org")) {
          tvApkUrl = url;
        }
      }
    } catch (_) {}
  }

  if (!tvApkUrl) return new Response("TV APK not configured", { status: 404 });

  const res = await fetch(tvApkUrl, { redirect: "follow" });
  if (!res.ok) return new Response("Download unavailable", { status: 502 });

  const outHeaders = {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": 'attachment; filename="jj-movies-tv.apk"',
    "Cache-Control": "no-store"
  };
  const len = res.headers.get("content-length");
  if (len) outHeaders["Content-Length"] = len;

  return new Response(res.body, { status: 200, headers: outHeaders });
}
