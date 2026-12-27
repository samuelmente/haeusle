/// <reference path="../pb_data/types.d.ts" />

const signedIn = '@request.auth.id != ""'
// A shortcut names itself so jobs knows whom to tell, a person cannot send for someone else
const ownShortcut =
  '@request.auth.id != "" && ((@request.auth.collectionName = "shortcuts" && @request.body.shortcut = @request.auth.id) || (@request.auth.collectionName != "shortcuts" && @request.body.shortcut = ""))'
const onlyServices = '@request.auth.collectionName = "services"'

migrate(
  (app) => {
    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.add(
      new RelationField({
        name: 'shortcut',
        collectionId: app.findCollectionByNameOrId('shortcuts').id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    items.createRule = ownShortcut
    app.save(items)

    const shortcuts = app.findCollectionByNameOrId('shortcuts')
    shortcuts.viewRule = onlyServices
    app.save(shortcuts)
  },
  (app) => {
    const shortcuts = app.findCollectionByNameOrId('shortcuts')
    shortcuts.viewRule = null
    app.save(shortcuts)

    const items = app.findCollectionByNameOrId('shopping_items')
    items.fields.removeByName('shortcut')
    items.createRule = signedIn
    app.save(items)
  },
)
