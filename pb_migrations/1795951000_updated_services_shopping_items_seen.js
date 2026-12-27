/// <reference path="../pb_data/types.d.ts" />

// Not updated: two saves in one millisecond share it. Only a batch checks this with the write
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
    items.updateRule = String(items.updateRule) + seenByJobs
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.updateRule = String(items.updateRule).replace(seenByJobs, '')
    app.save(items)
  },
)
