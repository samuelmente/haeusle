/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    rooms.fields.getByName('icon').values = [
      'package',
      'washing-machine',
      'flame',
      'wrench',
      'door',
      'stairs',
      'cooking-pot',
      'couch',
      'toilet',
      'bed',
      'baby',
      'bathtub',
      'shower',
      'ladder',
      'tree',
      'garage',
      'fork-knife',
      'desk',
      'sun-horizon',
      'plant',
    ]
    app.save(rooms)
  },
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    rooms.fields.getByName('icon').values = [
      'washing-machine',
      'package',
      'desk',
      'couch',
      'cooking-pot',
      'door',
      'toilet',
      'baby',
      'bed',
      'bathtub',
      'ladder',
      'sun-horizon',
      'plant',
      'tree',
      'fork-knife',
    ]
    app.save(rooms)
  },
)
