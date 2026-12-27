/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.add(
      new RelationField({
        name: 'replaces',
        collectionId: costs.id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(costs)
  },
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.removeByName('replaces')
    app.save(costs)
  },
)
