/// <reference path="../pb_data/types.d.ts" />

const listed = ['recurring_costs', 'recurring_tasks', 'bins', 'shopping_items', 'settings', 'todos']
// The lists from 1795950200, 1795950400, 1795950500 and 1795950600, each last in its rule
const fieldList = / && \(@request\.auth\.collectionName != "services" \|\| \([^()]*\)\)$/

// No way down, every build runs without the lists
migrate((app) => {
  for (const name of listed) {
    const collection = app.findCollectionByNameOrId(name)
    const kind = name === 'todos' ? 'createRule' : 'updateRule'
    // Rules arrive as Go pointers. String() returns the text
    const rule = String(collection[kind])
    // A rule changed by hand keeps the list, and jobs could not write a new field
    if (!fieldList.test(rule)) throw new Error(`The ${kind} of ${name} lacks the list for services`)
    collection[kind] = rule.replace(fieldList, '')
    app.save(collection)
  }
})
