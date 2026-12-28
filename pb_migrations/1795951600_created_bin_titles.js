/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.collectionName = "users"'
    const titles = new Collection({
      type: 'base',
      name: 'bin_titles',
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
      fields: [
        // Not required, an event without a SUMMARY has an empty title
        { name: 'title', type: 'text', max: 5000 },
        // Empty means the import leaves the title out
        {
          name: 'bin',
          type: 'relation',
          collectionId: app.findCollectionByNameOrId('bins').id,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'label', type: 'text', max: 100 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX `idx_bin_titles_title` ON `bin_titles` (`title`)'],
    })
    app.save(titles)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('bin_titles'))
  },
)
