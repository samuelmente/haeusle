/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    const icon = rooms.fields.getByName('icon')
    icon.values = [...icon.values, 'fork-knife']
    app.save(rooms)
  },
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    const icon = rooms.fields.getByName('icon')
    icon.values = icon.values.filter((value) => value !== 'fork-knife')
    app.save(rooms)
  },
)
