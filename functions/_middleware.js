// Source and credits to: https://github.com/pew/cloudflare-pages-social-preview
//
// Edit the metaTitle / metaDescription below for your own site.

const metaTitle = "Cloudflare Pages Template"
const metaDescription =
  "Get started with Cloudflare Pages by deploying this pretty simple template on your own account, and start playing around."

// Whitelist of characters allowed in the `myQuery` parameter that varies the
// social preview image. Anything else is dropped to prevent injection.
const SAFE_QUERY = /^[A-Za-z0-9 _.-]{1,64}$/

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

class ElementHandler {
  constructor(ogtag) {
    this.ogtag = ogtag
  }
  element(element) {
    element.append(this.ogtag, { html: true })
  }
}

export async function onRequest(context) {
  const { request, next } = context
  const res = await next()
  const url = new URL(request.url)

  if (!(url.pathname === "/index.html" || url.pathname === "/")) {
    return res
  }

  // Only proceed when the upstream response is HTML — avoids rewriting
  // non-HTML responses (e.g. errors, redirects) that hit this path.
  const contentType = res.headers.get("content-type") || ""
  if (!contentType.includes("text/html")) {
    return res
  }

  const canonicalUrl = `${url.origin}${url.pathname}`
  const rawQuery = url.searchParams.get("myQuery")
  const safeQuery = rawQuery && SAFE_QUERY.test(rawQuery) ? rawQuery : null
  const imageUrl = `${url.origin}/img/preview.png${
    safeQuery ? `?myQuery=${encodeURIComponent(safeQuery)}` : ""
  }`

  const ogtag = `
    <meta property="og:title" content="${escapeHtml(metaTitle)}" />
    <meta property="og:description" content="${escapeHtml(metaDescription)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />

    <meta property="og:image:height" content="630" />
    <meta property="og:image:width" content="1200" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(metaTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(metaDescription)}" />

    <meta name="description" content="${escapeHtml(metaDescription)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  `

  return new HTMLRewriter().on("head", new ElementHandler(ogtag)).transform(res)
}
