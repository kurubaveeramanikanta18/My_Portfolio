import { supabase } from "@/integrations/supabase/client";

// Bucket is private (workspace policy blocks public buckets), so we return
// a long-lived signed URL that the public site can render directly.
const TEN_YEARS_SECONDS = 60 * 60 * 24 * 365 * 10;
const PUBLIC_PORTFOLIO_MARKER = "/storage/v1/object/public/portfolio/";
const SIGNED_PORTFOLIO_MARKER = "/storage/v1/object/sign/portfolio/";

function getPortfolioPathFromUrl(url: string) {
  const marker = url.includes(PUBLIC_PORTFOLIO_MARKER)
    ? PUBLIC_PORTFOLIO_MARKER
    : url.includes(SIGNED_PORTFOLIO_MARKER)
      ? SIGNED_PORTFOLIO_MARKER
      : null;

  if (!marker) return null;

  const [, pathWithQuery] = url.split(marker);
  return pathWithQuery?.split("?")[0] || null;
}

export async function uploadToPortfolio(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() || "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("portfolio").upload(path, file, { upsert: true });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from("portfolio")
    .createSignedUrl(path, TEN_YEARS_SECONDS);
  if (signErr || !data?.signedUrl) throw signErr ?? new Error("Failed to sign URL");
  return data.signedUrl;
}

export async function getSignedPortfolioUrl(url: string): Promise<string> {
  if (url.includes(SIGNED_PORTFOLIO_MARKER) && url.includes("token=")) return url;

  const path = getPortfolioPathFromUrl(url);
  if (!path) return url;

  const { data, error } = await supabase.storage
    .from("portfolio")
    .createSignedUrl(path, TEN_YEARS_SECONDS);

  if (error || !data?.signedUrl) return url;
  return data.signedUrl;
}
