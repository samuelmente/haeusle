/// <reference path="../pb_data/types.d.ts" />

const systemFields = [
  'latest_version',
  'latest_version_checked_at',
  'latest_version_notes',
  'jobs_version',
  'jobs_seen_at',
]
const onlyServicesChangeThem =
  ' && (@request.auth.collectionName = "services" || (' +
  systemFields.map((name) => `@request.body.${name}:changed = false`).join(' && ') +
  '))'

migrate(
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    // Rules arrive as Go pointers. String() returns the text
    settings.updateRule = String(settings.updateRule) + onlyServicesChangeThem
    app.save(settings)
  },
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.updateRule = String(settings.updateRule).replace(onlyServicesChangeThem, '')
    app.save(settings)
  },
)
