/// <reference path="../pb_data/types.d.ts" />

// jobs only reads these and changes a few fields, so it adds and deletes none
const keptFromJobs = {
  recurring_costs: ['createRule', 'deleteRule'],
  recurring_tasks: ['createRule', 'deleteRule'],
  bins: ['createRule', 'deleteRule'],
  bin_pickups: ['createRule', 'updateRule', 'deleteRule'],
}
const notJobs = ' && @request.auth.collectionName != "services"'

migrate(
  (app) => {
    for (const [name, rules] of Object.entries(keptFromJobs)) {
      const collection = app.findCollectionByNameOrId(name)
      // Rules arrive as Go pointers. String() returns the text
      for (const rule of rules) collection[rule] = String(collection[rule]) + notJobs
      app.save(collection)
    }
  },
  (app) => {
    for (const [name, rules] of Object.entries(keptFromJobs)) {
      const collection = app.findCollectionByNameOrId(name)
      for (const rule of rules) collection[rule] = String(collection[rule]).replace(notJobs, '')
      app.save(collection)
    }
  },
)
