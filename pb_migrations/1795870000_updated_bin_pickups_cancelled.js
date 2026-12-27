/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const pickups = app.findCollectionByNameOrId('bin_pickups')
    pickups.fields.add(new BoolField({ name: 'cancelled' }))
    app.save(pickups)
  },
  (app) => {
    const pickups = app.findCollectionByNameOrId('bin_pickups')
    pickups.fields.removeByName('cancelled')
    app.save(pickups)
  },
)
