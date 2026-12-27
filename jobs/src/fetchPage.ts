import { lookup, type LookupAddress } from 'node:dns'
import http, { type IncomingMessage } from 'node:http'
import https from 'node:https'
import { isIP, type LookupFunction } from 'node:net'
import { PassThrough, Writable, type Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib'
import { isShortLink } from '../../src/lib/shopping/link.ts'
import { isPublicAddress } from './address.ts'

const TIMEOUT_MS = 8_000
const MAX_BYTES = 5 * 1024 * 1024
const MAX_REDIRECTS = 5

// Connects to the address checked here, so a second DNS lookup cannot redirect it
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
    if (error) return callback(error, [])
    if (addresses.length === 0 || !addresses.every(({ address }) => isPublicAddress(address))) {
      return callback(new Error(`${hostname} is not on the public internet`), [])
    }
    if (options.all) return callback(null, addresses)
    const [first] = addresses
    callback(null, first?.address ?? '', first?.family)
  })
}

// An IP literal skips DNS lookup, so it has to be checked here
export function checkUrl(url: URL) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('no web link')
  if (url.port !== '' || url.username !== '' || url.password !== '') {
    throw new Error('no plain web link')
  }
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host) !== 0 && !isPublicAddress(host)) {
    throw new Error(`${host} is not on the public internet`)
  }
}

export function isTemporary(status: number): boolean {
  return status === 408 || status === 429
}

function decoder(encoding: string | undefined): Transform {
  switch (encoding) {
    case 'gzip':
      return createGunzip()
    case 'deflate':
      return createInflate()
    case 'br':
      return createBrotliDecompress()
    default:
      return new PassThrough()
  }
}

export async function readBody(response: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  let size = 0
  const page = new Writable({
    write(chunk: Buffer, _encoding, done) {
      size += chunk.length
      if (size > MAX_BYTES) return done(new Error('page too big'))
      chunks.push(chunk)
      done()
    },
  })
  // pipeline instead of pipe: only it hands a broken-off answer on to the unpacker
  await pipeline(response, decoder(response.headers['content-encoding']), page)
  return Buffer.concat(chunks).toString('utf8')
}

type Answer =
  | { kind: 'redirect'; location: string }
  | { kind: 'page'; html: string }
  | { kind: 'none' }

function get(url: URL, signal: AbortSignal): Promise<Answer> {
  const client = url.protocol === 'https:' ? https : http
  return new Promise((resolve, reject) => {
    const request = client.get(
      url,
      {
        lookup: publicLookup,
        signal,
        headers: {
          'user-agent': 'Mozilla/5.0 (compatible; Haeusle/1.0)',
          accept: 'text/html,application/xhtml+xml',
          'accept-language': 'de-DE,de;q=0.9',
          'accept-encoding': 'gzip, deflate, br',
        },
      },
      (response) => {
        const status = response.statusCode ?? 0
        const location = response.headers.location
        if (status >= 300 && status < 400 && location !== undefined) {
          response.resume()
          return resolve({ kind: 'redirect', location })
        }
        // Rejecting leaves link_checked unchanged, so the next quarter hour asks the shop again
        if (isTemporary(status)) {
          response.resume()
          return reject(new Error(`answered ${status}`))
        }
        const type = response.headers['content-type'] ?? ''
        if (status !== 200 || !type.includes('html')) {
          response.resume()
          return resolve({ kind: 'none' })
        }
        readBody(response).then((html) => resolve({ kind: 'page', html }), reject)
      },
    )
    request.on('error', reject)
  })
}

export async function fetchPage(link: URL): Promise<string | null> {
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  let url = link
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    checkUrl(url)
    const answer = await get(url, signal)
    if (answer.kind === 'page') return answer.html
    if (answer.kind === 'none') return null
    url = new URL(answer.location, url)
  }
  return null
}

export async function resolveShortLink(link: URL): Promise<URL> {
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  let url = link
  for (let redirects = 0; redirects <= MAX_REDIRECTS && isShortLink(url); redirects++) {
    checkUrl(url)
    const answer = await get(url, signal)
    if (answer.kind !== 'redirect') break
    url = new URL(answer.location, url)
  }
  return url
}
