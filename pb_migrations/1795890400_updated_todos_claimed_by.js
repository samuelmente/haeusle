/// <reference path="../pb_data/types.d.ts" />

const asSignedIn =
  ' && (@request.body.claimed_by = "" || @request.body.claimed_by = @request.auth.id)'

migrate(
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    // Rules arrive as Go pointers. String() returns the text
    todos.createRule = String(todos.createRule) + asSignedIn
    todos.updateRule = String(todos.updateRule) + asSignedIn
    app.save(todos)
  },
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.createRule = String(todos.createRule).replace(asSignedIn, '')
    todos.updateRule = String(todos.updateRule).replace(asSignedIn, '')
    app.save(todos)
  },
)
