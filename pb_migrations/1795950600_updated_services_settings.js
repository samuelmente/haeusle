/// <reference path="../pb_data/types.d.ts" />

// What alive.ts and updateCheck.ts write, the household stays with the people
const changedByJobs = [
  'latest_version',
  'latest_version_checked_at',
  'latest_version_notes',
  'jobs_version',
  'jobs_seen_at',
]

function keptFromJobs(collection) {
  const kept = collection.fields
    .filter((field) => !field.system && !changedByJobs.includes(field.name))
    .map((field) => `@request.body.${field.name}:changed = false`)
  return ` && (@request.auth.collectionName != "services" || (${kept.join(' && ')}))`
}

migrate(
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    // Rules arrive as Go pointers. String() returns the text
    settings.updateRule = String(settings.updateRule) + keptFromJobs(settings)
    app.save(settings)
  },
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.updateRule = String(settings.updateRule).replace(keptFromJobs(settings), '')
    app.save(settings)
  },
)
