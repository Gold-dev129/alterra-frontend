/* global process */
import fs from 'fs';
import path from 'path';

const API_BASE = 'https://alterra-node.onrender.com';
const DEFAULT_TITLE = 'ALTERRA STUDIO';
const DEFAULT_DESCRIPTION = 'Crafting timeless pieces for the modern individual. Explore the ALTERRA STUDIO collection.';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getOrigin(req) {
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader) ? protoHeader[0] : (protoHeader || 'https').split(',')[0].trim();
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  return `${proto}://${host}`;
}

async function loadHtmlTemplate(origin) {
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.resolve('dist/index.html'),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf8');
    }
  }

  const res = await fetch(`${origin}/index.html`);
  if (res.ok) {
    return await res.text();
  }
  throw new Error('Unable to load index.html template');
}

async function isReachableImage(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(url, { method: 'HEAD', signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

function replaceMetaTag(html, attrName, attrValue, content) {
  const escaped = escapeHtml(content);
  const pattern = new RegExp(
    `<meta\\s+${attrName}=["']${attrValue}["']\\s+content=["'][^"']*["']\\s*/?>`,
    'i'
  );
  const tag = `<meta ${attrName}="${attrValue}" content="${escaped}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

export default async function handler(req, res) {
  try {
    const origin = getOrigin(req);
    const logoUrl = `${origin}/alterra-logo.jpg`;

    const queryId = Array.isArray(req.query?.id) ? req.query.id[0] : req.query?.id;
    let productId = queryId ? String(queryId).trim() : '';
    if (!productId && req.url) {
      const match = req.url.match(/^\/product\/([^/?#]+)/i);
      if (match) productId = decodeURIComponent(match[1]);
    }

    let title = DEFAULT_TITLE;
    let description = DEFAULT_DESCRIPTION;
    let image = logoUrl;
    let pageUrl = `${origin}/`;

    if (productId) {
      pageUrl = `${origin}/product/${encodeURIComponent(productId)}`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const apiRes = await fetch(`${API_BASE}/api/products/${encodeURIComponent(productId)}`, {
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (apiRes.ok) {
          const payload = await apiRes.json();
          const product = payload?.data?.product;
          if (product?.name) {
            title = product.name.trim();
            const cleanDesc = (product.description || '')
              .replace(/\[isPant\]/g, '')
              .replace(/\[type:pant\]/g, '')
              .trim();
            description = cleanDesc || `Shop ${title} at ALTERRA STUDIO.`;

            const candidateImage = product.images?.[0] ? String(product.images[0]).replace(/\\/g, '/') : '';
            if (await isReachableImage(candidateImage)) {
              image = candidateImage;
            }
          }
        }
      } catch {
        // Fall back to default metadata if backend is unreachable or times out
      }
    }

    let html = await loadHtmlTemplate(origin);
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
    html = replaceMetaTag(html, 'name', 'description', description);
    html = replaceMetaTag(html, 'property', 'og:title', title);
    html = replaceMetaTag(html, 'property', 'og:description', description);
    html = replaceMetaTag(html, 'property', 'og:image', image);
    html = replaceMetaTag(html, 'property', 'og:url', pageUrl);
    html = replaceMetaTag(html, 'name', 'twitter:title', title);
    html = replaceMetaTag(html, 'name', 'twitter:description', description);
    html = replaceMetaTag(html, 'name', 'twitter:image', image);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    res.status(200).send(html);
  } catch {
    res.redirect(302, '/index.html');
  }
}
