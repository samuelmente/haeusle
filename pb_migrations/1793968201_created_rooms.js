/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const signedIn = '@request.auth.id != ""'

    // PocketBase stores an empty number as 0, so floor 0 can also mean no floor. kind tells them apart
    const rooms = new Collection({
      type: 'base',
      name: 'rooms',
      listRule: signedIn,
      viewRule: signedIn,
      createRule: signedIn,
      updateRule: signedIn,
      deleteRule: signedIn,
      fields: [
        { name: 'name', type: 'text', required: true, max: 100 },
        { name: 'kind', type: 'select', required: true, maxSelect: 1, values: ['room', 'outside'] },
        { name: 'floor', type: 'number', onlyInt: true },
        { name: 'floor_label', type: 'text', max: 100 },
        {
          name: 'image_area',
          type: 'select',
          maxSelect: 1,
          values: [
            'roof',
            'attic',
            'bedroom',
            'bathroom',
            'kids_room',
            'living_room',
            'kitchen',
            'hallway',
            'laundry_room',
            'office',
          ],
        },
        // A new icon needs a migration
        {
          name: 'icon',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: [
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
          ],
        },
        { name: 'length_cm', type: 'number', onlyInt: true, min: 0 },
        { name: 'width_cm', type: 'number', onlyInt: true, min: 0 },
        { name: 'height_cm', type: 'number', onlyInt: true, min: 0 },
        { name: 'area_m2', type: 'number', min: 0 },
        { name: 'sort_order', type: 'number', onlyInt: true },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE UNIQUE INDEX `idx_rooms_image_area` ON `rooms` (`image_area`) WHERE `image_area` != ''",
      ],
    })

    app.save(rooms)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('rooms'))
  },
)
