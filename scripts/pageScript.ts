import { readFileSync } from 'node:fs'
import { productMetaKeys } from '../src/lib/shopping/linkInfo.ts'

const metaKeys = Object.values(productMetaKeys)

// Shortcuts runs it several times faster without comments and indentation. shortcutPage.js has no semicolons
export const pageScript = readFileSync(new URL('shortcutPage.js', import.meta.url), 'utf8')
  .replace("['__PRODUCT_META_KEYS__']", JSON.stringify(metaKeys))
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line !== '' && !line.startsWith('//'))
  .join('\n')

// The pieces of the page source the shortcut for apps sends. A greedy loop overflows the stack of iOS on large blocks
export const pagePieces =
  '<script[^>]*application/ld\\+json[^>]*>(?:(?!</script>)[\\s\\S])*?(?-i:"Product")[\\s\\S]*?</script>' +
  `|<meta[^>]*\\s(?:property|name)\\s*=\\s*["']?(?:${metaKeys.join('|')})(?=["'\\s/>])[^>]*>` +
  '|<span[^>]*id="productTitle"[^>]*>[^<]*</span>' +
  '|<span class="a-offscreen">[^<]*</span>'
