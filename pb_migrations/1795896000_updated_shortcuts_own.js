/// <reference path="../pb_data/types.d.ts" />

const person = '@request.auth.collectionName = "users"'
const own = `${person} && user = @request.auth.id`
const onlyServices = '@request.auth.collectionName = "services"'

migrate(
  (app) => {
    const shortcuts = app.findCollectionByNameOrId('shortcuts')
    shortcuts.listRule = own
    shortcuts.viewRule = `${onlyServices} || (${own})`
    shortcuts.createRule = `${person} && @request.body.user = @request.auth.id`
    shortcuts.deleteRule = own
    app.save(shortcuts)
  },
  (app) => {
    const shortcuts = app.findCollectionByNameOrId('shortcuts')
    shortcuts.listRule = null
    shortcuts.viewRule = onlyServices
    shortcuts.createRule = null
    shortcuts.deleteRule = null
    app.save(shortcuts)
  },
)
