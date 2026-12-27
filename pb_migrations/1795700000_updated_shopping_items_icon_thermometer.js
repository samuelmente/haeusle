/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    const icon = items.fields.getByName('icon')
    icon.values = [...icon.values, 'thermometer']
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    const icon = items.fields.getByName('icon')
    icon.values = icon.values.filter((value) => value !== 'thermometer')
    app.save(items)
  },
)
