/// <reference path="../pb_data/types.d.ts" />

function renameNotifyType(app, from, to) {
  const users = app.findCollectionByNameOrId('users')
  const field = users.fields.getByName('notify_types')
  field.values = [
    'todos',
    'bins',
    to,
    'deadlines',
    'deliveries',
    'garden',
    'frost',
    'backup',
    'weekly',
  ]
  app.save(users)
  // Saving the collection keeps the stored values, they still name the old type
  app
    .db()
    .newQuery('UPDATE users SET notify_types = REPLACE(notify_types, {:from}, {:to})')
    .bind({ from: `"${from}"`, to: `"${to}"` })
    .execute()
}

migrate(
  (app) => renameNotifyType(app, 'maintenance', 'recurring_tasks'),
  (app) => renameNotifyType(app, 'recurring_tasks', 'maintenance'),
)
