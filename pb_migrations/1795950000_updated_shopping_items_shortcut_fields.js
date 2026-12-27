/// <reference path="../pb_data/types.d.ts" />

// A shortcut only sends a title, a link and the page, see scripts/shortcutFile.ts
const leftEmpty = [
  'room',
  'project',
  'assignee',
  'shop',
  'price',
  'note',
  'icon',
  'tone',
  'ordered_at',
  'ordered_by',
  'delivery_date',
  'carrier',
  'tracking_number',
  'tracking_url',
  'arrived_at',
  'arrived_by',
  'link_checked',
]
const asNewWish =
  ' && (@request.auth.collectionName != "shortcuts" || (@request.body.status = "to_buy" && @request.body.quantity = 1 && @request.body.id:isset = false' +
  leftEmpty.map((name) => ` && @request.body.${name} = ""`).join('') +
  '))'
const keepsShortcut = ' && @request.body.shortcut:changed = false'

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    // Rules arrive as Go pointers. String() returns the text
    items.createRule = String(items.createRule) + asNewWish
    items.updateRule = String(items.updateRule) + keepsShortcut
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.createRule = String(items.createRule).replace(asNewWish, '')
    items.updateRule = String(items.updateRule).replace(keepsShortcut, '')
    app.save(items)
  },
)
