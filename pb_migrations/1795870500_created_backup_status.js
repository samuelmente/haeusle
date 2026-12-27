/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const jobs = '@request.auth.collectionName = "services"'
    const status = new Collection({
      type: 'base',
      name: 'backup_status',
      listRule: person,
      viewRule: person,
      createRule: jobs,
      updateRule: jobs,
      deleteRule: jobs,
      fields: [
        { name: 'name', type: 'text', required: true, max: 100 },
        { name: 'modified', type: 'date', required: true },
      ],
    })
    app.save(status)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('backup_status'))
  },
)
