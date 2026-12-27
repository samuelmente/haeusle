import type { ShoppingItemsResponse, TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { emptyFieldsFrom, readLinkInfo, type LinkInfo } from '../../src/lib/shopping/linkInfo.ts'
import { cleanLink, isShortLink, linkDomain } from '../../src/lib/shopping/link.ts'
import { sharedPlaceholder } from '../../src/lib/shopping/quickEntry.ts'
import { fetchPage, resolveShortLink } from './fetchPage.ts'
import { enabledNow } from './modules.ts'
import { ignoreNotFound } from './notFound.ts'
import { catchUpFilter, isStandIn, linkFields, linkTask, type ShoppingRecord } from './linkTask.ts'
import { readPageData } from './pageData.ts'
import { readPage } from './readPage.ts'
import { send } from './push.ts'
import { fromNextQuarterHour } from './quarterHour.ts'

const noInfo: LinkInfo = { title: null, price: null, shop: null }

const lookedUp = new Map<string, string>()

function warn(link: URL | null, error: unknown) {
  const where = link === null ? '' : `${linkDomain(link)}: `
  console.warn(`links: ${where}${errorText(error)}`)
}

async function lookUp(link: URL | null, record: ShoppingRecord): Promise<LinkInfo | null> {
  const page = readPageData(record.page_data)
  if (page !== null) return readLinkInfo(page)
  if (record.page_html) return readLinkInfo(readPage(record.page_html))
  if (link === null) return null
  try {
    const html = await fetchPage(link)
    return html === null ? noInfo : readLinkInfo(readPage(html))
  } catch (error) {
    warn(link, error)
    return null
  }
}

// An answer for another link or for what a shortcut sent before is outdated
function isOutdated(record: ShoppingRecord, current: ShoppingRecord): boolean {
  return (
    current.link !== record.link ||
    current.page_html !== record.page_html ||
    JSON.stringify(current.page_data) !== JSON.stringify(record.page_data)
  )
}

async function fillFromText(pb: TypedPocketBase, record: ShoppingRecord, title: string | null) {
  const items = pb.collection('shopping_items')
  const current = await items.getOne(record.id).catch(ignoreNotFound)
  if (current === null || isOutdated(record, current)) return
  await items.update(record.id, {
    ...(title !== null && isStandIn(current.title, null) && { title }),
    page_data: null,
    page_html: '',
  })
}

async function fill(
  pb: TypedPocketBase,
  record: ShoppingRecord,
  link: URL,
  sharedTitle: string | null,
) {
  const resolved = isShortLink(link)
    ? await resolveShortLink(link).catch((error: unknown) => {
        warn(link, error)
        return null
      })
    : link
  const target = cleanLink(resolved ?? link)
  // An unresolved short link is not the shop's page, so jobs neither asks it nor marks it checked
  const found = await lookUp(resolved === null ? null : target, record)
  const answer = resolved === null ? null : found
  const page = found ?? noInfo
  const info = { ...page, title: page.title ?? sharedTitle }

  // Read again: the item may have been changed or deleted in the meantime
  const items = pb.collection('shopping_items')
  const current = await items.getOne(record.id).catch(ignoreNotFound)
  if (current === null || isOutdated(record, current)) return
  const title = isStandIn(current.title, link) ? '' : current.title
  const changes = emptyFieldsFrom({ ...linkFields({ ...current, title }), link: target }, info)
  const update = {
    ...changes,
    ...(target.href !== record.link && { link: target.href }),
    // Even when nothing was filled, so the shop is not fetched again
    ...(answer !== null && current.link_checked !== target.href && { link_checked: target.href }),
    ...(current.page_data != null && { page_data: null }),
    ...(current.page_html !== '' && { page_html: '' }),
  }
  if (Object.keys(update).length === 0) return
  lookedUp.set(record.id, target.href)
  await items.update(record.id, update)
  console.log(`links: ${Object.keys(update).join(', ')} for ${linkDomain(target)}`)
}

async function handle(pb: TypedPocketBase, record: ShoppingRecord) {
  const task = linkTask(record, lookedUp.get(record.id))
  if (task.kind === 'none') return
  if (task.kind === 'text') {
    await fillFromText(pb, record, task.title).catch((error: unknown) => warn(null, error))
    return
  }
  lookedUp.set(record.id, record.link)
  await fill(pb, record, task.link, task.sharedTitle).catch((error: unknown) => {
    // Not saved, so the next change of the item asks the shop again
    lookedUp.delete(record.id)
    warn(task.link, error)
  })
}

async function confirm(
  pb: TypedPocketBase,
  record: Pick<ShoppingItemsResponse, 'id' | 'shortcut'>,
) {
  // The link is still filled, only the push would point into a switched-off area
  if (!(await enabledNow(pb)).includes('shopping')) return
  const current = await pb.collection('shopping_items').getOne(record.id).catch(ignoreNotFound)
  if (current === null) return
  const { user } = await pb.collection('shortcuts').getOne(record.shortcut)
  const devices = await pb
    .collection('push_subscriptions')
    .getFullList({ filter: pb.filter('user = {:user}', { user }) })
  const name = current.title === sharedPlaceholder ? 'Einkauf' : current.title
  const message = { body: `${name} ist auf der Liste`, url: `/shopping/${record.id}` }
  for (const device of devices) await send(pb, device, message)
}

// One item after the other: a few items a day need no more, and two shortcuts at once wait briefly
function inTurn() {
  let last = Promise.resolve()
  return (task: () => Promise<void>) => {
    last = last.then(task).catch((error: unknown) => warn(null, error))
    return last
  }
}

export async function watchLinks(pb: TypedPocketBase) {
  const next = inTurn()
  const catchUp = async () => {
    const records = await pb.collection('shopping_items').getFullList({ filter: catchUpFilter })
    for (const record of records) void next(() => handle(pb, record))
  }
  // Forgetting lookedUp lets the catch-up ask again a shop that did not answer
  fromNextQuarterHour(
    () =>
      next(async () => {
        lookedUp.clear()
        await catchUp()
      }),
    (error) => warn(null, error),
  )
  await pb.realtime.subscribe('PB_CONNECT', () => {
    void catchUp().catch((error: unknown) => warn(null, error))
  })
  await pb.collection('shopping_items').subscribe('*', ({ action, record }) => {
    if (action === 'delete') {
      lookedUp.delete(record.id)
      return
    }
    if (action === 'create' && record.shortcut !== '') {
      void next(async () => {
        await handle(pb, record)
        await confirm(pb, record)
      })
      return
    }
    void next(() => handle(pb, record))
  })
}
