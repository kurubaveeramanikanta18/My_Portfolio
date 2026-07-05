import { useEffect, useState } from "react";
import { getSignedPortfolioUrl } from "@/lib/upload";

type PortfolioImageProps = {
  src: string | null | undefined;
  alt?: string;
  className?: string;
};

export function PortfolioImage({ src, alt = "", className }: PortfolioImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState(src ?? "");

  useEffect(() => {
    let cancelled = false;
    setResolvedSrc(src ?? "");

    if (!src) return;

    getSignedPortfolioUrl(src)
      .then((url) => {
        if (!cancelled) setResolvedSrc(url);
      })
      .catch(() => {
        if (!cancelled) setResolvedSrc(src);
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!resolvedSrc) return null;

  return <img src={resolvedSrc} alt={alt} className={className} loading="lazy" />;
}