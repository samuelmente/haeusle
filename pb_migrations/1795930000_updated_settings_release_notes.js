/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    // GitHub allows up to 125000 characters in the text of a release
    settings.fields.add(new TextField({ name: 'latest_version_notes', max: 125000 }))
    app.save(settings)
  },
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.fields.removeByName('latest_version_notes')
    app.save(settings)
  },
)
