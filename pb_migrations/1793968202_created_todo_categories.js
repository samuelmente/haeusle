/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const signedIn = '@request.auth.id != ""'

    const categories = new Collection({
      type: 'base',
      name: 'todo_categories',
      listRule: signedIn,
      viewRule: signedIn,
      createRule: signedIn,
      updateRule: signedIn,
      deleteRule: signedIn,
      fields: [
        { name: 'name', type: 'text', required: true, max: 50 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      // NOCASE only folds A to Z. The app checks umlauts with sameName
      indexes: [
        'CREATE UNIQUE INDEX `idx_todo_categories_name` ON `todo_categories` (`name` COLLATE NOCASE)',
      ],
    })

    app.save(categories)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('todo_categories'))
  },
)
