/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.fields.add(
      new RelationField({
        name: 'recurring_task',
        collectionId: app.findCollectionByNameOrId('recurring_tasks').id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(todos)
  },
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.fields.removeByName('recurring_task')
    app.save(todos)
  },
)
