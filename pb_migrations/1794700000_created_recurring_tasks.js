/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const relation = (name, collection) => ({
      name,
      type: 'relation',
      collectionId: app.findCollectionByNameOrId(collection).id,
      maxSelect: 1,
      cascadeDelete: false,
    })
    const tasks = new Collection({
      type: 'base',
      name: 'recurring_tasks',
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        relation('room', 'rooms'),
        {
          name: 'priority',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['high', 'medium', 'low'],
        },
        {
          name: 'interval_months',
          type: 'number',
          required: true,
          onlyInt: true,
          min: 1,
          max: 120,
        },
        { name: 'lead_days', type: 'number', onlyInt: true, min: 0, max: 90 },
        { name: 'cost', type: 'number', onlyInt: true, min: 0 },
        relation('assignee', 'users'),
        { name: 'paused', type: 'bool' },
        { name: 'anchor_date', type: 'date', required: true },
        { name: 'planned_until', type: 'date' },
        { name: 'note', type: 'text', max: 2000 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(tasks)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('recurring_tasks'))
  },
)
