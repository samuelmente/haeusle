/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const sentOrReceived = `${person} && (from = @request.auth.id || to = @request.auth.id)`
    const users = app.findCollectionByNameOrId('users').id
    const thanks = new Collection({
      type: 'base',
      name: 'thanks',
      listRule: sentOrReceived,
      viewRule: sentOrReceived,
      createRule: `${person} && @request.body.from = @request.auth.id && @request.body.to != @request.auth.id && @request.body.delivered_at:isset = false`,
      updateRule: `${person} && to = @request.auth.id && @request.body.from:isset = false && @request.body.to:isset = false`,
      deleteRule: null,
      fields: [
        { name: 'from', type: 'relation', required: true, collectionId: users, maxSelect: 1 },
        { name: 'to', type: 'relation', required: true, collectionId: users, maxSelect: 1 },
        { name: 'delivered_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true },
      ],
    })
    app.save(thanks)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('thanks'))
  },
)
