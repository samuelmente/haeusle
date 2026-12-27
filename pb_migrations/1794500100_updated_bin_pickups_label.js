/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const pickups = app.findCollectionByNameOrId('bin_pickups')
    pickups.fields.add(new TextField({ name: 'label', max: 100 }))
    app.save(pickups)
  },
  (app) => {
    const pickups = app.findCollectionByNameOrId('bin_pickups')
    pickups.fields.removeByName('label')
    app.save(pickups)
  },
)
