/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const signedIn = '@request.auth.id != ""'
    const users = app.findCollectionByNameOrId('users').id

    const relation = (name, collectionId) => ({
      name,
      type: 'relation',
      collectionId,
      maxSelect: 1,
      cascadeDelete: false,
    })

    const todos = new Collection({
      type: 'base',
      name: 'todos',
      listRule: signedIn,
      viewRule: signedIn,
      createRule: signedIn,
      updateRule: signedIn,
      deleteRule: signedIn,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        {
          name: 'priority',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['high', 'medium', 'low'],
        },
        { name: 'due_date', type: 'date' },
        { name: 'completed_at', type: 'date' },
        relation('assignee', users),
        relation('room', app.findCollectionByNameOrId('rooms').id),
        relation('category', app.findCollectionByNameOrId('todo_categories').id),
        relation('claimed_by', users),
        { name: 'claimed_on', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })

    app.save(todos)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('todos'))
  },
)
