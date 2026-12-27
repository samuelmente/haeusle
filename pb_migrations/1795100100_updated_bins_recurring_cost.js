/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.add(
      new RelationField({
        name: 'recurring_cost',
        collectionId: app.findCollectionByNameOrId('recurring_costs').id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(bins)
  },
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.removeByName('recurring_cost')
    app.save(bins)
  },
)
