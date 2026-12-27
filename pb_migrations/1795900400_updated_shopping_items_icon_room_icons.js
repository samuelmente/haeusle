/// <reference path="../pb_data/types.d.ts" />

// A wish without its own icon shows its room's, so every room icon must be choosable here too
migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    const icon = items.fields.getByName('icon')
    icon.values = [...icon.values, 'stairs', 'wrench']
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    const icon = items.fields.getByName('icon')
    icon.values = icon.values.filter((value) => value !== 'stairs' && value !== 'wrench')
    app.save(items)
  },
)
