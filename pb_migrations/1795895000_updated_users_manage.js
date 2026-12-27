/// <reference path="../pb_data/types.d.ts" />

const person = '@request.auth.collectionName = "users"'

function cascadeThanks(app, cascade) {
  const thanks = app.findCollectionByNameOrId('thanks')
  for (const name of ['from', 'to']) thanks.fields.getByName(name).cascadeDelete = cascade
  app.save(thanks)
}

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.createRule = person
    users.deleteRule = `${person} && id != @request.auth.id`
    users.fields.getByName('password').min = 12
    users.fields.getByName('email').required = false
    app.save(users)
    cascadeThanks(app, true)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.createRule = null
    users.deleteRule = null
    users.fields.getByName('password').min = 8
    users.fields.getByName('email').required = true
    app.save(users)
    cascadeThanks(app, false)
  },
)
