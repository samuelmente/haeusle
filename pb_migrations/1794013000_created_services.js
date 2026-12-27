/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const services = new Collection({
      type: 'auth',
      name: 'services',
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      passwordAuth: { enabled: true, identityFields: ['email'] },
    })
    app.save(services)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('services'))
  },
)
