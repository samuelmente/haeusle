/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(
      new SelectField({
        name: 'icon',
        maxSelect: 1,
        values: [
          'package',
          'washing-machine',
          'desk',
          'couch',
          'cooking-pot',
          'fork-knife',
          'door',
          'toilet',
          'baby',
          'bed',
          'bathtub',
          'shower',
          'lamp',
          'ladder',
          'stack',
          'paint-roller',
          'solar-panel',
          'charging-station',
          'siren',
          'flame',
          'lightning',
          'drop',
          'garage',
          'warehouse',
          'sun-horizon',
          'plant',
          'tree',
        ],
      }),
      new SelectField({
        name: 'tone',
        maxSelect: 1,
        values: ['brick', 'sky', 'honey', 'sage', 'berry', 'linen'],
      }),
    )
    app.save(items)
  },
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('icon')
    items.fields.removeByName('tone')
    app.save(items)
  },
)
