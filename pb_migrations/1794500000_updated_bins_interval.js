/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.add(new NumberField({ name: 'interval_days', onlyInt: true, min: 0, max: 365 }))
    bins.fields.add(new DateField({ name: 'last_taken_at' }))
    bins.fields.getByName('match_text').required = false
    app.save(bins)
  },
  (app) => {
    const bins = app.findCollectionByNameOrId('bins')
    bins.fields.removeByName('interval_days')
    bins.fields.removeByName('last_taken_at')
    bins.fields.getByName('match_text').required = true
    app.save(bins)
  },
)
