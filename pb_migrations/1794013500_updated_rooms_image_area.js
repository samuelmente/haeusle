/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    const imageArea = rooms.fields.getByName('image_area')
    imageArea.values = [...imageArea.values, 'boiler_room']
    app.save(rooms)
  },
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    const imageArea = rooms.fields.getByName('image_area')
    imageArea.values = imageArea.values.filter((value) => value !== 'boiler_room')
    app.save(rooms)
  },
)
