/// <reference path="../pb_data/types.d.ts" />

const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'

// From top to bottom, with the rule the app used to group the rooms
const fixedFloors = [
  ['attic', 'Dachgeschoss'],
  ['upper', 'Obergeschoss'],
  ['ground', 'Erdgeschoss'],
  ['cellar', 'Keller'],
  ['outside', 'Außen'],
]

function fixedFloorOf(room) {
  if (room.getString('kind') === 'outside') return 'outside'
  const floor = room.getInt('floor')
  if (floor < 0) return 'cellar'
  if (floor === 0) return 'ground'
  if (floor === 1) return 'upper'
  return 'attic'
}

const fixedNumbers = { attic: 2, upper: 1, ground: 0, cellar: -1, outside: 0 }

migrate(
  (app) => {
    const floors = new Collection({
      type: 'base',
      name: 'floors',
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
      fields: [
        { name: 'name', type: 'text', required: true, max: 40 },
        { name: 'sort_order', type: 'number', onlyInt: true },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(floors)

    const rooms = app.findCollectionByNameOrId('rooms')
    const placed = app.findAllRecords(rooms).map((room) => [room.id, fixedFloorOf(room)])
    const floorIds = {}
    for (const [key, name] of fixedFloors) {
      if (!placed.some(([, floor]) => floor === key)) continue
      const floor = new Record(floors)
      floor.set('name', name)
      floor.set('sort_order', Object.keys(floorIds).length + 1)
      app.save(floor)
      floorIds[key] = floor.id
    }

    for (const name of ['kind', 'floor', 'floor_label']) rooms.fields.removeByName(name)
    // Without cascade a required relation keeps a floor with rooms from being deleted
    rooms.fields.add(
      new RelationField({
        name: 'floor',
        required: true,
        collectionId: floors.id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(rooms)

    for (const [id, key] of placed) {
      const room = app.findRecordById(rooms, id)
      room.set('floor', floorIds[key])
      app.save(room)
    }
  },
  (app) => {
    const rooms = app.findCollectionByNameOrId('rooms')
    const placed = app.findAllRecords(rooms).map((room) => {
      const name = app.findRecordById('floors', room.getString('floor')).getString('name')
      // A floor added in the app has no number, its rooms go to the ground floor
      const fixed = fixedFloors.find(([, fixedName]) => fixedName === name)
      return [room.id, fixed === undefined ? 'ground' : fixed[0]]
    })

    rooms.fields.removeByName('floor')
    rooms.fields.add(
      new SelectField({
        name: 'kind',
        required: true,
        maxSelect: 1,
        values: ['room', 'outside'],
      }),
    )
    rooms.fields.add(new NumberField({ name: 'floor', onlyInt: true }))
    rooms.fields.add(new TextField({ name: 'floor_label', max: 100 }))
    app.save(rooms)

    for (const [id, key] of placed) {
      const room = app.findRecordById(rooms, id)
      room.set('kind', key === 'outside' ? 'outside' : 'room')
      room.set('floor', fixedNumbers[key])
      app.save(room)
    }
    app.delete(app.findCollectionByNameOrId('floors'))
  },
)
