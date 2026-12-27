// Any other scheme stays text, javascript: in particular
export function webLink(text: string): URL | null {
  const url = URL.parse(text)
  return url !== null && (url.protocol === 'https:' || url.protocol === 'http:') ? url : null
}

export function linkDomain(url: URL): string {
  return url.hostname.replace(/^www\./, '')
}

export function normalizeLink(text: string): string | null {
  const trimmed = text.trim()
  if (webLink(trimmed) !== null) return trimmed
  if (/^[a-z][a-z\d+.-]*:|\s/i.test(trimmed)) return null
  const link = `https://${trimmed}`
  const url = webLink(link)
  // Domains end in letters, which keeps 17.80 as text, and a user name was an email address
  return url !== null && url.username === '' && /\.[a-z]{2,}$/i.test(url.hostname) ? link : null
}

const trackingParams = [
  /^utm_/,
  /^(gclid|gbraid|wbraid|fbclid|msclkid|igshid|mc_cid|mc_eid|_ga|ref|ref_)$/,
]

const amazonHost = /(^|\.)amazon\.(de|com|co\.uk|fr|it|es|nl|at|pl|se)$/
const amazonProduct = /\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?]|$)/i

export function cleanLink(url: URL): URL {
  const amazon = amazonHost.test(url.hostname) ? amazonProduct.exec(url.pathname) : null
  if (amazon !== null) return new URL(`https://${url.hostname}/dp/${amazon[1]?.toUpperCase()}`)
  const clean = new URL(url)
  for (const name of [...clean.searchParams.keys()]) {
    if (trackingParams.some((pattern) => pattern.test(name))) clean.searchParams.delete(name)
  }
  return clean
}

const shortLinkHosts = ['amzn.eu', 'amzn.to', 'a.co', 'applink.ikea.com']

export function isShortLink(url: URL): boolean {
  return shortLinkHosts.includes(url.hostname)
}
