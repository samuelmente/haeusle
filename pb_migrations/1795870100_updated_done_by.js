/// <reference path="../pb_data/types.d.ts" />

const doneBy = {
  todos: ['completed_by'],
  shopping_items: ['ordered_by', 'arrived_by'],
  bin_pickups: ['put_out_by', 'put_back_by'],
  projects: ['completed_by'],
}
const asSignedIn = (fields) =>
  fields
    .map(
      (field) => ` && (@request.body.${field} = "" || @request.body.${field} = @request.auth.id)`,
    )
    .join('')

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users').id
    for (const [name, fields] of Object.entries(doneBy)) {
      const collection = app.findCollectionByNameOrId(name)
      if (name === 'projects') collection.fields.add(new DateField({ name: 'completed_at' }))
      for (const field of fields) {
        collection.fields.add(
          new RelationField({
            name: field,
            collectionId: users,
            maxSelect: 1,
            cascadeDelete: false,
          }),
        )
      }
      // Rules arrive as Go pointers. String() returns the text
      collection.createRule = String(collection.createRule) + asSignedIn(fields)
      collection.updateRule = String(collection.updateRule) + asSignedIn(fields)
      app.save(collection)
    }
  },
  (app) => {
    for (const [name, fields] of Object.entries(doneBy)) {
      const collection = app.findCollectionByNameOrId(name)
      collection.createRule = String(collection.createRule).replace(asSignedIn(fields), '')
      collection.updateRule = String(collection.updateRule).replace(asSignedIn(fields), '')
      for (const field of fields) collection.fields.removeByName(field)
      if (name === 'projects') collection.fields.removeByName('completed_at')
      app.save(collection)
    }
  },
)
