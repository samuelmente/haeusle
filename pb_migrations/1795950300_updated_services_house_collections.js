/// <reference path="../pb_data/types.d.ts" />

// jobs needs none of these, hooks reach them without the rules
const hiddenFromJobs = ['rooms', 'floors', 'todo_categories', 'projects']
const rules = ['listRule', 'viewRule', 'createRule', 'updateRule', 'deleteRule']
const notJobs = ' && @request.auth.collectionName != "services"'

migrate(
  (app) => {
    for (const name of hiddenFromJobs) {
      const collection = app.findCollectionByNameOrId(name)
      // Rules arrive as Go pointers. String() returns the text
      for (const rule of rules) collection[rule] = String(collection[rule]) + notJobs
      app.save(collection)
    }
  },
  (app) => {
    for (const name of hiddenFromJobs) {
      const collection = app.findCollectionByNameOrId(name)
      for (const rule of rules) collection[rule] = String(collection[rule]).replace(notJobs, '')
      app.save(collection)
    }
  },
)
