/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.fields.add(new TextField({ name: 'jobs_version', max: 50 }))
    settings.fields.add(new DateField({ name: 'jobs_seen_at' }))
    app.save(settings)
  },
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.fields.removeByName('jobs_version')
    settings.fields.removeByName('jobs_seen_at')
    app.save(settings)
  },
)
