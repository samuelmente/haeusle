/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(new TextField({ name: 'page_html', max: 300000 }))
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('page_html')
    app.save(items)
  },
)
