/// <reference path="../pb_data/types.d.ts" />

// jobs creates each with exactly this id, the primary key then refuses a second record
const singletons = { push_keys: 'pushkeys0000000', backup_status: 'backupstatus000' }

const onlyWith = (id) => ` && @request.body.id = "${id}"`

migrate(
  (app) => {
    const pairs = app.countRecords('push_keys')
    if (pairs > 1) {
      throw new Error(
        `push_keys holds ${pairs} key pairs and every push subscription belongs to one of them. Nothing was changed. Which pair stays needs a decision by hand, do not delete or replace a pair without it`,
      )
    }
    // jobs notes the newest zip anew every quarter hour, the others are outdated
    const statuses = app.findRecordsByFilter('backup_status', 'id != ""', '-modified', 0, 0)
    for (const outdated of statuses.slice(1)) app.delete(outdated)

    for (const [name, id] of Object.entries(singletons)) {
      app.db().newQuery(`UPDATE ${name} SET id = {:id}`).bind({ id }).execute()
      const collection = app.findCollectionByNameOrId(name)
      // Rules arrive as Go pointers. String() returns the text
      collection.createRule = String(collection.createRule) + onlyWith(id)
      app.save(collection)
    }
  },
  (app) => {
    for (const [name, id] of Object.entries(singletons)) {
      const collection = app.findCollectionByNameOrId(name)
      collection.createRule = String(collection.createRule).replace(onlyWith(id), '')
      app.save(collection)
    }
  },
)
