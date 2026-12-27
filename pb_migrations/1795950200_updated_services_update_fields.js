/// <reference path="../pb_data/types.d.ts" />

// What the runs of jobs change, see renewals.ts, newAmounts.ts and recurring.ts
const changedByJobs = {
  recurring_costs: ['contract_end'],
  recurring_tasks: ['recurring_cost', 'planned_until'],
  bins: ['recurring_cost'],
}

function keptFromJobs(collection, allowed) {
  const kept = collection.fields
    .filter((field) => !field.system && field.type !== 'autodate' && !allowed.includes(field.name))
    .map((field) => `@request.body.${field.name}:changed = false`)
  return ` && (@request.auth.collectionName != "services" || (${kept.join(' && ')}))`
}

migrate(
  (app) => {
    for (const [name, allowed] of Object.entries(changedByJobs)) {
      const collection = app.findCollectionByNameOrId(name)
      // Rules arrive as Go pointers. String() returns the text
      collection.updateRule = String(collection.updateRule) + keptFromJobs(collection, allowed)
      app.save(collection)
    }
  },
  (app) => {
    for (const [name, allowed] of Object.entries(changedByJobs)) {
      const collection = app.findCollectionByNameOrId(name)
      collection.updateRule = String(collection.updateRule).replace(
        keptFromJobs(collection, allowed),
        '',
      )
      app.save(collection)
    }
  },
)
