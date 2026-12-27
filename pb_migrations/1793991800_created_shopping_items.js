/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const signedIn = '@request.auth.id != ""'

    const relation = (name, collectionId) => ({
      name,
      type: 'relation',
      collectionId,
      maxSelect: 1,
      cascadeDelete: false,
    })

    // PocketBase stores an empty number as 0, so a price of 0 means none
    const shoppingItems = new Collection({
      type: 'base',
      name: 'shopping_items',
      listRule: signedIn,
      viewRule: signedIn,
      createRule: signedIn,
      updateRule: signedIn,
      deleteRule: signedIn,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        relation('room', app.findCollectionByNameOrId('rooms').id),
        { name: 'link', type: 'url' },
        { name: 'shop', type: 'text', max: 100 },
        { name: 'price', type: 'number', onlyInt: true, min: 0 },
        { name: 'quantity', type: 'number', required: true, onlyInt: true, min: 1 },
        {
          name: 'status',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['wish', 'to_buy', 'ordered', 'arrived'],
        },
        relation('assignee', app.findCollectionByNameOrId('users').id),
        { name: 'ordered_at', type: 'date' },
        { name: 'delivery_date', type: 'date' },
        {
          name: 'carrier',
          type: 'select',
          maxSelect: 1,
          values: ['dhl', 'hermes', 'dpd', 'gls', 'ups', 'other'],
        },
        { name: 'tracking_number', type: 'text', max: 100 },
        { name: 'tracking_url', type: 'url' },
        { name: 'note', type: 'text', max: 2000 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })

    app.save(shoppingItems)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('shopping_items'))
  },
)
