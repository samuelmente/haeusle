/// <reference path="../pb_data/types.d.ts" />

// Name and time of the zip tell a checked one, jobs no longer compares the file state
migrate(
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    status.fields.removeByName('zip_fingerprint')
    app.save(status)
  },
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    status.fields.add(new TextField({ name: 'zip_fingerprint' }))
    app.save(status)
  },
)
