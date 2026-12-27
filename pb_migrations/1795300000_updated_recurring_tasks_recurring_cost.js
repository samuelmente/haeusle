/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const tasks = app.findCollectionByNameOrId('recurring_tasks')
    tasks.fields.add(
      new RelationField({
        name: 'recurring_cost',
        collectionId: app.findCollectionByNameOrId('recurring_costs').id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(tasks)
  },
  (app) => {
    const tasks = app.findCollectionByNameOrId('recurring_tasks')
    tasks.fields.removeByName('recurring_cost')
    app.save(tasks)
  },
)
