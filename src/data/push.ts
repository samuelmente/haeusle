import { deviceName } from '@/lib/push/device'
import { pb } from './pocketbase'

export type PushState = 'unsupported' | 'blocked' | 'off' | 'on'

export type Device = { id: string; name: string; here: boolean }

export type Devices = { list: Device[]; here: PushState; nameHere: string }

// Safari offers push only to the app on the home screen
export const pushSupported = () => 'PushManager' in window

async function ownRecord(endpoint: string) {
  const { items } = await pb
    .collection('push_subscriptions')
    .getList(1, 1, { filter: pb.filter('endpoint = {:endpoint}', { endpoint }) })
  return items[0] ?? null
}

async function currentSubscription() {
  const registration = await navigator.serviceWorker.ready
  return registration.pushManager.getSubscription()
}

export const thisDeviceName = () => deviceName(navigator.userAgent, navigator.maxTouchPoints)

// The list rule shows only the person's own subscriptions
export async function readDevices(): Promise<Devices> {
  const records = await pb.collection('push_subscriptions').getFullList({ sort: 'created' })
  const endpoint = pushSupported() ? (await currentSubscription())?.endpoint : undefined
  const list = records.map((record) => {
    const here = record.endpoint === endpoint
    // Subscribed before devices had names
    const name = record.device_name || (here ? thisDeviceName() : 'Gerät')
    return { id: record.id, name, here }
  })
  const here: PushState = !pushSupported()
    ? 'unsupported'
    : Notification.permission === 'denied'
      ? 'blocked'
      : list.some((device) => device.here)
        ? 'on'
        : 'off'
  return {
    list: list.toSorted((a, b) => Number(b.here) - Number(a.here)),
    here,
    nameHere: thisDeviceName(),
  }
}

export async function allowPush() {
  // First, while the tap still counts: Safari asks only right after one
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return
  const registration = await navigator.serviceWorker.ready
  const { public_key } = await pb.collection('push_public_keys').getFirstListItem('')
  const old = await registration.pushManager.getSubscription()
  if (old !== null && (await ownRecord(old.endpoint)) !== null) return
  // Without a record jobs has dropped it or it belongs to someone else, the browser would hand it out again
  await old?.unsubscribe()
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: public_key,
  })
  const { keys } = subscription.toJSON()
  await pb.collection('push_subscriptions').create({
    user: pb.authStore.record?.id,
    endpoint: subscription.endpoint,
    p256dh: keys?.['p256dh'],
    auth: keys?.['auth'],
    device_name: thisDeviceName(),
  })
}

export async function removeDevice(device: Device) {
  await pb.collection('push_subscriptions').delete(device.id)
  if (device.here) await (await currentSubscription())?.unsubscribe()
}

// On a shared device the next person gets a new endpoint, the old one is unique in push_subscriptions
export async function dropPush() {
  if (!pushSupported()) return
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  if (subscription == null) return
  const own = await ownRecord(subscription.endpoint).catch(() => null)
  // Offline the record stays, jobs deletes it once the push service rejects the endpoint
  if (own !== null)
    await pb
      .collection('push_subscriptions')
      .delete(own.id)
      .catch(() => {})
  await subscription.unsubscribe()
}
