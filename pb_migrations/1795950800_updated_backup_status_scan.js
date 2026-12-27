/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    // An empty folder keeps the status, it holds the time of the scan
    for (const name of ['name', 'modified']) status.fields.getByName(name).required = false
    status.fields.add(new DateField({ name: 'scanned_at' }))
    status.fields.add(new DateField({ name: 'scan_failed_at' }))
    app.save(status)
  },
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    status.fields.removeByName('scanned_at')
    status.fields.removeByName('scan_failed_at')
    for (const name of ['name', 'modified']) status.fields.getByName(name).required = true
    app.save(status)
    for (const empty of app.findRecordsByFilter('backup_status', 'name = ""', '', 0, 0)) {
      app.delete(empty)
    }
  },
)
