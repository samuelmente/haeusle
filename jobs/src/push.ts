import https from 'node:https'
import { ClientResponseError } from 'pocketbase'
import { WebPushError, generateVAPIDKeys, sendNotification, setVapidDetails } from 'web-push'
import type {
  PushSubscriptionsResponse,
  SentNotificationsRecord,
  TypedPocketBase,
} from '../../src/data/pocketbase-types.ts'
import { errorText } from '../../src/lib/errorText.ts'
import type { PushMessage } from '../../src/lib/pushMessage.ts'
import { publicLookup } from './fetchPage.ts'

export type SubscriptionRecord = Pick<
  PushSubscriptionsResponse,
  'id' | 'user' | 'endpoint' | 'p256dh' | 'auth'
>

// Same for every instance: Apple rejects a subject without a real https or mailto address
const SUBJECT = 'https://github.com/samuelmente/haeusle'

// Anyone signed in can store an endpoint, so it must not reach into the home network
const agent = new https.Agent({ lookup: publicLookup })
const TIMEOUT_MS = 10_000

// Chrome, Firefox and Safari, Apple and Mozilla answer from changing subdomains
const PUSH_SERVICES = ['fcm.googleapis.com', 'push.services.mozilla.com', 'push.apple.com']

function isPushService({ protocol, port, hostname }: URL) {
  return (
    protocol === 'https:' &&
    port === '' &&
    PUSH_SERVICES.some((service) => hostname === service || hostname.endsWith(`.${service}`))
  )
}

// The push service has dropped these, a retry would never arrive
const GONE = [404, 410]

// Answered with a busy or failing service, or no connection was made
const NOT_CONNECTED = ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN']
const RETRY_PAUSE_MS = 2_000

function surelyNotTaken(error: unknown) {
  if (error instanceof WebPushError) return error.statusCode === 429 || error.statusCode >= 500
  return error instanceof Error && 'code' in error && NOT_CONNECTED.includes(String(error.code))
}

function warn(error: unknown) {
  console.warn(`push: ${errorText(error)}`)
}

// The create rule allows only this id, so a second start cannot add a second pair
const KEYS_ID = 'pushkeys0000000'

function isTaken(error: unknown) {
  return (
    error instanceof ClientResponseError &&
    error.response['data']?.id?.code === 'validation_not_unique'
  )
}

async function createKeys(pb: TypedPocketBase) {
  const { publicKey, privateKey } = generateVAPIDKeys()
  const keys = { id: KEYS_ID, public_key: publicKey, private_key: privateKey }
  try {
    return await pb.collection('push_keys').create(keys)
  } catch (error) {
    if (!isTaken(error)) throw error
    return pb.collection('push_keys').getOne(KEYS_ID)
  }
}

async function loadKeys(pb: TypedPocketBase) {
  const [stored] = await pb.collection('push_keys').getFullList()
  const keys = stored ?? (await createKeys(pb))
  setVapidDetails(SUBJECT, keys.public_key, keys.private_key)
}

export async function send(pb: TypedPocketBase, record: SubscriptionRecord, message: PushMessage) {
  const subscription = {
    endpoint: record.endpoint,
    keys: { p256dh: record.p256dh, auth: record.auth },
  }
  try {
    if (!isPushService(new URL(record.endpoint))) throw new Error('not a push service')
    const payload = JSON.stringify(message)
    const options = { agent, timeout: TIMEOUT_MS }
    await sendNotification(subscription, payload, options).catch(async (error: unknown) => {
      if (!surelyNotTaken(error)) throw error
      await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE_MS))
      return sendNotification(subscription, payload, options)
    })
  } catch (error) {
    if (error instanceof WebPushError && GONE.includes(error.statusCode)) {
      await pb.collection('push_subscriptions').delete(record.id).catch(warn)
      return
    }
    warn(error)
  }
}

export type Note = Pick<SentNotificationsRecord, 'user' | 'kind' | 'key' | 'day'>
export type Delivery = { devices: readonly SubscriptionRecord[]; message: PushMessage }

export async function noteThenSend(
  pb: TypedPocketBase,
  notes: readonly Note[],
  deliveries: readonly Delivery[],
) {
  // Noted before sending: a lost message is better than one sent twice
  const batch = pb.createBatch()
  for (const note of notes) batch.collection('sent_notifications').create(note)
  await batch.send()
  for (const { devices, message } of deliveries) {
    for (const device of devices) await send(pb, device, message)
  }
}

export async function watchPush(pb: TypedPocketBase) {
  await loadKeys(pb)
  await pb.collection('push_subscriptions').subscribe('*', ({ action, record }) => {
    if (action !== 'create') return
    void send(pb, record, { body: 'Mitteilungen sind an', url: '/' })
  })
}
