/// <reference path="../pb_data/types.d.ts" />

// Takes back the check from 1795951000: jobs reads again before it writes, that is enough here
const readByJobs = ['title', 'price', 'shop', 'link', 'page_data', 'page_html']
const seenByJobs = ` && (@request.auth.collectionName != "services" || (${readByJobs
  .map(
    (field) => `@request.body.seen_${field}:isset = true && @request.body.seen_${field} = ${field}`,
  )
  .join(' && ')}))`

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    // Rules arrive as Go pointers. String() returns the text
    const rule = String(items.updateRule)
    // A rule changed by hand keeps the check, and jobs without seen_* could fill nothing
    if (!rule.includes(seenByJobs)) {
      throw new Error('The update rule of shopping_items lacks the seen_* check of 1795951000')
    }
    items.updateRule = rule.replace(seenByJobs, '')
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.updateRule = String(items.updateRule) + seenByJobs
    app.save(items)
  },
)
