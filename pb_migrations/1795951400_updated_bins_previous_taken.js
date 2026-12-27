/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.add(new DateField({ name: 'previous_taken_at' }))
    app.save(bins)
  },
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.removeByName('previous_taken_at')
    app.save(bins)
  },
)
