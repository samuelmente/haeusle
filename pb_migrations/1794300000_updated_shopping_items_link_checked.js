/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(new URLField({ name: 'link_checked' }))
    app.save(items)
    app.db().newQuery("UPDATE shopping_items SET link_checked = link WHERE link != ''").execute()
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('link_checked')
    app.save(items)
  },
)
