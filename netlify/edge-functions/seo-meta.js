import { getStore } from '@netlify/blobs';

function escAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveAbsoluteUrl(rawUrl, baseOrigin) {
  const val = String(rawUrl ?? '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  const cleanBase = String(baseOrigin || '').replace(/\/+$/, '');
  const cleanPath = val.startsWith('/') ? val : `/${val}`;
  return `${cleanBase}${cleanPath}`;
}

function upsertMetaTag(headHtml, attrName, attrVal, contentVal) {
  if (!contentVal) return headHtml;
  const safeContent = escAttr(contentVal);
  const escapedKey = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<meta\\s+[^>]*${attrName}=["']${escapedKey}["'][^>]*>`, 'i');
  const replacement = `<meta ${attrName}="${attrVal}" content="${safeContent}" />`;
  if (re.test(headHtml)) {
    return headHtml.replace(re, replacement);
  }
  return `${headHtml}\n  ${replacement}`;
}

function upsertCanonical(headHtml, hrefVal) {
  if (!hrefVal) return headHtml;
  const safeHref = escAttr(hrefVal);
  const re = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  const replacement = `<link rel="canonical" href="${safeHref}" />`;
  if (re.test(headHtml)) {
    return headHtml.replace(re, replacement);
  }
  return `${headHtml}\n  ${replacement}`;
}

export default async (request, context) => {
  const response = await context.next();
  if (!response || response.status !== 200) return response;

  const url = new URL(request.url);
  const contentType = response.headers.get('content-type') || '';

  try {
    const store = getStore({ name: 'daram-cms', consistency: 'strong' });
    const settings = await store.get('live/settings', { type: 'json' });
    if (!settings || typeof settings !== 'object') return response;

    const baseOrigin = String(settings.canonicalBaseUrl || url.origin).trim().replace(/\/+$/, '') || url.origin;

    // 1. Dynamic sitemap.xml canonical domain sync
    if (url.pathname === '/sitemap.xml' && contentType.includes('xml')) {
      const xml = await response.text();
      const updatedXml = xml.replace(/https:\/\/dhyana-dongtan\.netlify\.app/g, escAttr(baseOrigin));
      return new Response(updatedXml, {
        status: response.status,
        headers: response.headers
      });
    }

    if (!contentType.includes('text/html')) return response;

    const html = await response.text();
    const headEndIdx = html.indexOf('</head>');
    if (headEndIdx === -1) {
      return new Response(html, { status: response.status, headers: response.headers });
    }

    let head = html.slice(0, headEndIdx);
    const rest = html.slice(headEndIdx);

    const isHome = url.pathname === '/' || url.pathname === '/index.html';
    const cleanPathname = isHome ? '/' : url.pathname.endsWith('.html') ? url.pathname : `${url.pathname}.html`;
    const canonicalHref = `${baseOrigin}${cleanPathname}`;

    // Homepage gets full title/description override; subpages inherit site_name, og:image, keywords & verification tags
    if (isHome && settings.siteTitle) {
      head = head.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(settings.siteTitle)}</title>`);
    }
    if (isHome && settings.metaDescription) {
      head = upsertMetaTag(head, 'name', 'description', settings.metaDescription);
    }

    if (settings.metaKeywords) {
      head = upsertMetaTag(head, 'name', 'keywords', settings.metaKeywords);
    }

    const robotsVal = settings.robotsAllow === false ? 'noindex, nofollow' : 'index, follow';
    head = upsertMetaTag(head, 'name', 'robots', robotsVal);

    if (settings.naverSiteVerification) {
      head = upsertMetaTag(head, 'name', 'naver-site-verification', settings.naverSiteVerification);
    }
    if (settings.googleSiteVerification) {
      head = upsertMetaTag(head, 'name', 'google-site-verification', settings.googleSiteVerification);
    }

    head = upsertCanonical(head, canonicalHref);
    head = upsertMetaTag(head, 'property', 'og:url', canonicalHref);

    if (settings.siteName) {
      head = upsertMetaTag(head, 'property', 'og:site_name', `${settings.siteName} | 디야나요가 동탄점`);
    }

    if (isHome) {
      const ogTitle = settings.ogTitle || settings.siteTitle || '';
      const ogDesc = settings.ogDescription || settings.metaDescription || '';
      if (ogTitle) {
        head = upsertMetaTag(head, 'property', 'og:title', ogTitle);
        head = upsertMetaTag(head, 'name', 'twitter:title', ogTitle);
      }
      if (ogDesc) {
        head = upsertMetaTag(head, 'property', 'og:description', ogDesc);
        head = upsertMetaTag(head, 'name', 'twitter:description', ogDesc);
      }
    }

    if (settings.ogImage) {
      const absOgImg = resolveAbsoluteUrl(settings.ogImage, baseOrigin);
      head = upsertMetaTag(head, 'property', 'og:image', absOgImg);
      head = upsertMetaTag(head, 'name', 'twitter:image', absOgImg);
    }

    const outHeaders = new Headers(response.headers);
    outHeaders.set('Cache-Control', 'public, max-age=0, must-revalidate');

    return new Response(head + rest, {
      status: response.status,
      headers: outHeaders
    });
  } catch {
    return response;
  }
};

export const config = {
  onError: 'bypass',
  path: [
    '/',
    '/index.html',
    '/teachers',
    '/teachers.html',
    '/stories',
    '/stories.html',
    '/gallery',
    '/gallery.html',
    '/questions',
    '/questions.html',
    '/sitemap.xml'
  ]
};
