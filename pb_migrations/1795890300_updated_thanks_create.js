/// <reference path="../pb_data/types.d.ts" />

const unset = '@request.body.delivered_at:isset = false'
const unsetOrEmpty = '(@request.body.delivered_at:isset = false || @request.body.delivered_at = "")'

migrate(
  (app) => {
    const thanks = app.findCollectionByNameOrId('thanks')
    // Rules arrive as Go pointers. String() returns the text
    thanks.createRule = String(thanks.createRule).replace(unset, unsetOrEmpty)
    app.save(thanks)
  },
  (app) => {
    const thanks = app.findCollectionByNameOrId('thanks')
    thanks.createRule = String(thanks.createRule).replace(unsetOrEmpty, unset)
    app.save(thanks)
  },
)
