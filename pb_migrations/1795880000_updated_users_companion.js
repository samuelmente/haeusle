/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.fields.add(new SelectField({ name: 'companion', maxSelect: 1, values: ['teddy', 'cat'] }))
    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.fields.removeByName('companion')
    app.save(users)
  },
)
