/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const categories = app.findCollectionByNameOrId('todo_categories')
    categories.fields.add(
      new RelationField({
        name: 'merged_into',
        collectionId: categories.id,
        maxSelect: 1,
        cascadeDelete: true,
      }),
    )
    categories.indexes = [
      "CREATE UNIQUE INDEX `idx_todo_categories_name` ON `todo_categories` (`name` COLLATE NOCASE) WHERE `merged_into` = ''",
    ]
    app.save(categories)
  },
  (app) => {
    const categories = app.findCollectionByNameOrId('todo_categories')
    categories.indexes = [
      'CREATE UNIQUE INDEX `idx_todo_categories_name` ON `todo_categories` (`name` COLLATE NOCASE)',
    ]
    categories.fields.removeByName('merged_into')
    app.save(categories)
  },
)
