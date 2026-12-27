/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const shortcuts = new Collection({
      type: 'auth',
      name: 'shortcuts',
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      passwordAuth: { enabled: true, identityFields: ['email'] },
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('users').id,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'name', type: 'text', required: true, max: 50 },
      ],
    })
    app.save(shortcuts)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('shortcuts'))
  },
)
