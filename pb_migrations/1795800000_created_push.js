/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users').id
    const own = '@request.auth.collectionName != "shortcuts" && user = @request.auth.id'
    const ownOrJobs =
      '@request.auth.collectionName != "shortcuts" && (user = @request.auth.id || @request.auth.collectionName = "services")'
    const subscriptions = new Collection({
      type: 'base',
      name: 'push_subscriptions',
      listRule: ownOrJobs,
      viewRule: ownOrJobs,
      createRule: own,
      updateRule: `${own} && @request.body.user:changed = false`,
      deleteRule: ownOrJobs,
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: true,
          collectionId: users,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'endpoint', type: 'url', required: true },
        { name: 'p256dh', type: 'text', required: true, max: 200 },
        { name: 'auth', type: 'text', required: true, max: 100 },
        { name: 'device_name', type: 'text', max: 100 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX `idx_push_subscriptions_endpoint` ON `push_subscriptions` (`endpoint`)',
      ],
    })
    app.save(subscriptions)

    const jobs = '@request.auth.collectionName = "services"'
    const sent = new Collection({
      type: 'base',
      name: 'sent_notifications',
      listRule: jobs,
      viewRule: jobs,
      createRule: jobs,
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: true,
          collectionId: users,
          maxSelect: 1,
          cascadeDelete: true,
        },
        {
          name: 'kind',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['morning', 'bins_out', 'bins_back', 'bin_calendar', 'notice', 'backup'],
        },
        { name: 'key', type: 'text', max: 100 },
        { name: 'day', type: 'date', required: true },
        { name: 'created', type: 'autodate', onCreate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX `idx_sent_notifications` ON `sent_notifications` (`user`, `kind`, `key`, `day`)',
      ],
    })
    app.save(sent)

    const keys = new Collection({
      type: 'base',
      name: 'push_keys',
      listRule: jobs,
      viewRule: jobs,
      createRule: jobs,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'public_key', type: 'text', required: true, max: 200 },
        { name: 'private_key', type: 'text', required: true, max: 200 },
        { name: 'created', type: 'autodate', onCreate: true },
      ],
    })
    app.save(keys)

    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const publicKeys = new Collection({
      type: 'view',
      name: 'push_public_keys',
      listRule: person,
      viewRule: person,
      viewQuery: 'SELECT id, public_key FROM push_keys',
    })
    app.save(publicKeys)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('push_public_keys'))
    app.delete(app.findCollectionByNameOrId('push_keys'))
    app.delete(app.findCollectionByNameOrId('sent_notifications'))
    app.delete(app.findCollectionByNameOrId('push_subscriptions'))
  },
)
