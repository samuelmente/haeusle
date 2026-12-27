/// <reference path="../pb_data/types.d.ts" />

const signedIn = '@request.auth.id != ""'
const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
const collections = ['users', 'rooms', 'todo_categories', 'todos', 'shopping_items']
const rules = ['listRule', 'viewRule', 'createRule', 'updateRule', 'deleteRule']

function replaceRules(app, from, to) {
  for (const name of collections) {
    const collection = app.findCollectionByNameOrId(name)
    for (const rule of rules) {
      if (name === 'shopping_items' && rule === 'createRule') continue
      // Rules arrive as Go pointers. String() returns the text
      if (String(collection[rule]) === from) collection[rule] = to
    }
    app.save(collection)
  }
}

migrate(
  (app) => replaceRules(app, signedIn, person),
  (app) => replaceRules(app, person, signedIn),
)
