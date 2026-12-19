async function hasLink(env, envKey, supabaseKey) {
  let url = (env[envKey] || "").trim();

  if (env.SUPABASE_URL && env.SUPABASE_KEY) {
    try {
      const base = env.SUPABASE_URL.trim().replace(/\/+$/, "");
      const key = env.SUPABASE_KEY.trim();
      const headers = { apikey: key };
      if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

      const sRes = await fetch(
        `${base}/rest/v1/site_settings?key=eq.${supabaseKey}&select=value`,
        { headers }
      );
      if (sRes.ok) {
        const rows = await sRes.json();
        const dbUrl = rows?.[0]?.value?.url?.trim();
        if (dbUrl && !dbUrl.includes("download.jjmovies.dpdns.org")) {
          url = dbUrl;
        }
      }
    } catch (_) {}
  }

  return Boolean(url);
}

export async function onRequestGet(context) {
  const { env } = context;
  const [mobile, tv] = await Promise.all([
    hasLink(env, "APK_DOWNLOAD_URL", "app_download_config"),
    hasLink(env, "TV_APK_DOWNLOAD_URL", "tv_app_download_config")
  ]);

  return new Response(JSON.stringify({ mobile, tv }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}
