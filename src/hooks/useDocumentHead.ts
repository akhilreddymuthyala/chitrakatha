import { useEffect } from 'react';
import { DRIVE_IMAGES, driveImg } from '@/data/driveImages';

interface DocumentHeadOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  structuredData?: Record<string, unknown>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function resolveSiteOrigin(): string {
  const configured =
    typeof __SITE_URL__ === 'string' && __SITE_URL__.trim().length > 0
      ? __SITE_URL__.trim().replace(/\/+$/, '')
      : '';
  if (configured) return configured;
  return window.location.origin;
}

/**
 * Updates per-route document title, meta description, Open Graph & Twitter tags,
 * canonical URL (via env SITE_URL when configured), and JSON-LD structured data.
 */
export function useDocumentHead({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
  ogImage,
  structuredData,
}: DocumentHeadOptions) {
  useEffect(() => {
    document.title = title;

    const origin = resolveSiteOrigin();
    const canonicalUrl = `${origin}${canonicalPath}`;
    const resolvedOgImage = ogImage || driveImg(DRIVE_IMAGES.hero.id, 1200);
    const absoluteOgImage = resolvedOgImage.startsWith('http')
      ? resolvedOgImage
      : `${origin}${resolvedOgImage}`;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteOgImage);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteOgImage);

    let canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    const scriptId = 'ck-structured-data';
    const existingScript = document.getElementById(scriptId);
    if (structuredData) {
      const script = existingScript ?? document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, ogType, ogImage, structuredData]);
}
