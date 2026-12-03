import { readFile, writeFile } from 'node:fs/promises'
import { createServer, loadEnv } from 'vite'

const dist = new URL('../dist/', import.meta.url)
const indexPath = new URL('index.html', dist)
const template = await readFile(indexPath, 'utf8')
const site = loadEnv('production', process.cwd(), 'PUBLIC_SITE_URL').PUBLIC_SITE_URL?.trim()

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

function jsonForHtml(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

function pageHtml(title, head = []) {
  return template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace('</head>', () => `${head.join('\n    ')}\n  </head>`)
}

let resumeHtml = pageHtml('Resume')
if (site) {
  const siteUrl = new URL(site)
  if (siteUrl.protocol !== 'https:' || siteUrl.href !== `${siteUrl.origin}/`) {
    throw new Error('PUBLIC_SITE_URL must be an HTTPS origin, for example https://example.com.')
  }

  const vite = await createServer({
    mode: 'production',
    appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null },
  })

  try {
    const { loadPublishedPortfolio, renderPortfolio, formatPortfolioText } = await vite.ssrLoadModule(
      '/src/entry-prerender.tsx',
    )
    const data = await loadPublishedPortfolio()
    const { profile } = data
    const title = [profile.fullName, profile.headline].filter(Boolean).join(' — ')
    const canonical = siteUrl.href
    const resumeUrl = new URL('/resume', siteUrl).href
    const sitemapUrl = new URL('/sitemap.xml', siteUrl).href
    const description = profile.summary || title
    const sameAs = [profile.links.linkedin, profile.links.github, profile.links.leetcode]
      .filter((link) => /^https?:\/\/\S+$/i.test(link ?? ''))
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: canonical,
      mainEntity: {
        '@type': 'Person',
        name: profile.fullName,
        description,
        url: canonical,
        ...(profile.headline && { jobTitle: profile.headline }),
        ...(sameAs.length && { sameAs }),
      },
    }

    const homepage = pageHtml(title, [
      `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
      '<link rel="alternate" type="text/plain" href="/portfolio.txt" title="Portfolio as plain text" />',
      `<script type="application/ld+json">${jsonForHtml(structuredData)}</script>`,
    ]).replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, () =>
      `<meta name="description" content="${escapeHtml(description)}" />`,
    ).replace('<div id="root"></div>', () =>
      `<div id="root">${renderPortfolio(data)}</div>\n`
      + `    <script id="portfolio-snapshot" type="application/json">${jsonForHtml(data)}</script>`,
    )

    resumeHtml = pageHtml(`${profile.fullName} — Resume`, [
      `<link rel="canonical" href="${escapeHtml(resumeUrl)}" />`,
    ])
    const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + `  <url><loc>${escapeHtml(canonical)}</loc></url>\n`
      + `  <url><loc>${escapeHtml(resumeUrl)}</loc></url>\n`
      + '</urlset>\n'

    await Promise.all([
      writeFile(indexPath, homepage),
      writeFile(new URL('portfolio.txt', dist), formatPortfolioText(data, siteUrl)),
      writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\nSitemap: ${sitemapUrl}\n`),
      writeFile(new URL('sitemap.xml', dist), sitemap),
    ])
    console.log(`Pre-rendered ${canonical} and generated portfolio.txt, robots.txt, and sitemap.xml.`)
  } finally {
    await vite.close()
  }
}

const noIndex = ['<meta name="robots" content="noindex" />']
await Promise.all([
  writeFile(new URL('resume.html', dist), resumeHtml),
  writeFile(new URL('admin.html', dist), pageHtml('Portfolio Admin', noIndex)),
  writeFile(new URL('404.html', dist), pageHtml('Page Not Found', noIndex)),
])
