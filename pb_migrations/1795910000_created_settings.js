/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const modules = ['shopping', 'bins', 'recurring', 'projects', 'costs']
    const login = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const settings = new Collection({
      type: 'base',
      name: 'settings',
      listRule: login,
      viewRule: login,
      createRule: null,
      updateRule: login,
      deleteRule: null,
      fields: [
        {
          name: 'disabled_modules',
          type: 'select',
          maxSelect: modules.length,
          values: modules,
        },
        { name: 'setup_completed_at', type: 'date' },
        { name: 'latest_version', type: 'text', max: 50 },
        { name: 'latest_version_checked_at', type: 'date' },
      ],
    })
    app.save(settings)

    const record = new Record(settings)
    // An instance that already has people never sees the setup
    if (app.countRecords('users') > 0) record.set('setup_completed_at', new DateTime())
    app.save(record)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('settings'))
  },
)
