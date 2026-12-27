/// <reference path="../pb_data/types.d.ts" />

// What links.ts fills in, jobs adds no item and deletes none
const filledByJobs = ['title', 'price', 'shop', 'link', 'link_checked', 'page_data', 'page_html']
const notJobs = ' && @request.auth.collectionName != "services"'

function keptFromJobs(collection) {
  const kept = collection.fields
    .filter((field) => !field.system && field.type !== 'autodate')
    .filter((field) => !filledByJobs.includes(field.name))
    .map((field) => `@request.body.${field.name}:changed = false`)
  return ` && (@request.auth.collectionName != "services" || (${kept.join(' && ')}))`
}

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    // Rules arrive as Go pointers. String() returns the text
    items.createRule = String(items.createRule) + notJobs
    items.updateRule = String(items.updateRule) + keptFromJobs(items)
    items.deleteRule = String(items.deleteRule) + notJobs
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.createRule = String(items.createRule).replace(notJobs, '')
    items.updateRule = String(items.updateRule).replace(keptFromJobs(items), '')
    items.deleteRule = String(items.deleteRule).replace(notJobs, '')
    app.save(items)
  },
)
