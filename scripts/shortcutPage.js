var meta = {}
var metaKeys = ['__PRODUCT_META_KEYS__']
document.querySelectorAll('meta[property], meta[name]').forEach(function (tag) {
  var key = tag.getAttribute('property') || tag.getAttribute('name') || ''
  if (metaKeys.includes(key) && !(key in meta)) meta[key] = tag.getAttribute('content') || ''
})
// page_data holds at most 200 kB
var structured = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
  .map(function (script) {
    return script.textContent
  })
  .filter(function (text) {
    return text.length < 20000 && text.includes('"Product"')
  })
  .slice(0, 8)
function shown(selector) {
  var element = document.querySelector(selector)
  return element ? element.textContent.trim() : null
}
var price = document.querySelector('[itemprop="price"]')
completion(
  JSON.stringify({
    title: location.hostname.replace(/^www\./, ''),
    link: location.href,
    status: 'to_buy',
    quantity: 1,
    // shortcutFile.ts declares it in a line in front of this script
    shortcut: shortcut,
    page_data: {
      structured: structured,
      meta: meta,
      shown: {
        title: shown('#productTitle'),
        price:
          shown('.a-price .a-offscreen') ||
          (price ? price.getAttribute('content') || price.textContent.trim() : null),
      },
    },
  }),
)
