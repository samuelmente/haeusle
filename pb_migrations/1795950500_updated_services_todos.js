/// <reference path="../pb_data/types.d.ts" />

// The todo recurring.ts adds, a copy of its task. jobs changes no todo and deletes none
const copiedFromTask = ['title', 'priority', 'assignee']
const setByJobs = [...copiedFromTask, 'due_date', 'recurring_task']
const notJobs = ' && @request.auth.collectionName != "services"'

function addedByJobs(collection) {
  // :isset also catches modifiers like category+, :changed is meant for updates
  const unset = collection.fields
    .filter((field) => !setByJobs.includes(field.name))
    .map((field) => `@request.body.${field.name}:isset = false`)
  // Without a task the required title matches nothing, so jobs adds no todo of its own
  const copied = copiedFromTask.map(
    (name) => `@request.body.${name} = @request.body.recurring_task.${name}`,
  )
  return ` && (@request.auth.collectionName != "services" || (${[...copied, ...unset].join(' && ')}))`
}

migrate(
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    // Rules arrive as Go pointers. String() returns the text
    todos.createRule = String(todos.createRule) + addedByJobs(todos)
    todos.updateRule = String(todos.updateRule) + notJobs
    todos.deleteRule = String(todos.deleteRule) + notJobs
    app.save(todos)
  },
  (app) => {
    const todos = app.findCollectionByNameOrId('todos')
    todos.createRule = String(todos.createRule).replace(addedByJobs(todos), '')
    todos.updateRule = String(todos.updateRule).replace(notJobs, '')
    todos.deleteRule = String(todos.deleteRule).replace(notJobs, '')
    app.save(todos)
  },
)
