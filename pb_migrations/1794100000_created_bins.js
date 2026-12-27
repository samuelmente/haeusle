/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const rules = {
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
    }
    const bins = new Collection({
      type: 'base',
      name: 'bins',
      ...rules,
      fields: [
        { name: 'name', type: 'text', required: true, max: 50 },
        {
          name: 'color',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['blue', 'yellow', 'brown', 'grey', 'green'],
        },
        { name: 'size_l', type: 'number', onlyInt: true, min: 0 },
        { name: 'match_text', type: 'text', required: true, max: 50 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX `idx_bins_name` ON `bins` (`name`)'],
    })
    app.save(bins)

    const pickups = new Collection({
      type: 'base',
      name: 'bin_pickups',
      ...rules,
      fields: [
        {
          name: 'bin',
          type: 'relation',
          collectionId: app.findCollectionByNameOrId('bins').id,
          required: true,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'date', type: 'date', required: true },
        { name: 'ics_uid', type: 'text', required: true, max: 200 },
        { name: 'put_out_at', type: 'date' },
        { name: 'put_back_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX `idx_bin_pickups_ics_uid` ON `bin_pickups` (`ics_uid`)'],
    })
    app.save(pickups)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('bin_pickups'))
    app.delete(app.findCollectionByNameOrId('bins'))
  },
)
