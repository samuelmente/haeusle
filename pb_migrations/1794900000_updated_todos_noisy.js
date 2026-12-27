/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.fields.add(new BoolField({ name: 'noisy' }))
    app.save(todos)
  },
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.fields.removeByName('noisy')
    app.save(todos)
  },
)
