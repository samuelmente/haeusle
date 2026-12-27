/// <reference path="../pb_data/types.d.ts" />

// Not hidden: jobs is not a superuser and needs to read it
migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(new JSONField({ name: 'page_data', maxSize: 200000 }))
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('page_data')
    app.save(items)
  },
)
