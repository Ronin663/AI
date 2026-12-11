import { useEffect } from 'react';

type SEOProps = {
  title: string;
  description: string;
  path?: string;
};

export function SEO({ title, description, path = '/' }: SEOProps) {
  useEffect(() => {
    document.title = title;
    const pageUrl = new URL(`/#${path}`, window.location.origin).href;
    const imageUrl = new URL('/og-image.jpg', window.location.origin).href;

    setMeta('meta[name="description"]', 'name', 'content', description);
    setMeta('meta[property="og:title"]', 'property', 'content', title);
    setMeta('meta[property="og:description"]', 'property', 'content', description);
    setMeta('meta[property="og:url"]', 'property', 'content', pageUrl);
    setMeta('meta[property="og:image"]', 'property', 'content', imageUrl);
    setMeta('meta[property="og:image:alt"]', 'property', 'content', 'Kiran Plastic Moulding — precision plastic moulding in Pune');
    setMeta('meta[name="twitter:card"]', 'name', 'content', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'content', title);
    setMeta('meta[name="twitter:description"]', 'name', 'content', description);
    setMeta('meta[name="twitter:image"]', 'name', 'content', imageUrl);
    setMeta('meta[name="twitter:url"]', 'name', 'content', pageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;
  }, [title, description, path]);

  return null;
}

function setMeta(selector: string, key: 'name' | 'property', keyValue: string, content: string) {
  let meta = document.head.querySelector<HTMLMetaElement>(selector);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(key, keyValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}
