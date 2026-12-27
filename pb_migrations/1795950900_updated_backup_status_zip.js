/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    status.fields.add(
      new SelectField({ name: 'zip_check', maxSelect: 1, values: ['ok', 'failed'] }),
    )
    status.fields.add(new DateField({ name: 'zip_checked_at' }))
    // dev, inode, size, mtime and ctime of the state unzip read
    status.fields.add(new TextField({ name: 'zip_fingerprint' }))
    app.save(status)
  },
  (app) => {
    const status = app.findCollectionByNameOrId('backup_status')
    for (const name of ['zip_check', 'zip_checked_at', 'zip_fingerprint']) {
      status.fields.removeByName(name)
    }
    app.save(status)
  },
)
