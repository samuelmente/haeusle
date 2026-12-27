/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const projects = app.findCollectionByNameOrId('projects').id
    for (const name of ['todos', 'shopping_items']) {
      const collection = app.findCollectionByNameOrId(name)
      collection.fields.add(
        new RelationField({
          name: 'project',
          collectionId: projects,
          maxSelect: 1,
          cascadeDelete: false,
        }),
      )
      app.save(collection)
    }
  },
  (app) => {
    for (const name of ['todos', 'shopping_items']) {
      const collection = app.findCollectionByNameOrId(name)
      collection.fields.removeByName('project')
      app.save(collection)
    }
  },
)
