/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(new DateField({ name: 'arrived_at' }))
    app.save(items)
    app
      .db()
      .newQuery("UPDATE shopping_items SET arrived_at = updated WHERE status = 'arrived'")
      .execute()
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('arrived_at')
    app.save(items)
  },
)
