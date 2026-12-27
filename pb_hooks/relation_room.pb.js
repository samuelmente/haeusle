/// <reference path="../pb_data/types.d.ts" />

// Validate runs on create and update, before the fields are checked
onRecordValidate(
  (e) => {
    const project = e.record.getString('project')
    // shopping_items has no recurring_task, getString gives ''
    const task = e.record.getString('recurring_task')
    if (project !== '' && task !== '') {
      throw new BadRequestError('A todo belongs to a project or a recurring task, not both', {
        project: new ValidationError('one_relation', 'Only a project or a recurring task'),
      })
    }
    // findRecordById throws on an unknown id, before PocketBase names the field in e.next()
    if (project !== '') {
      const [found] = e.app.findRecordsByIds('projects', [project])
      // A project for the whole house leaves the room to each todo and item
      const room = found ? found.getString('room') : ''
      if (room !== '') e.record.set('room', room)
    } else if (task !== '') {
      const [found] = e.app.findRecordsByIds('recurring_tasks', [task])
      if (found) e.record.set('room', found.getString('room'))
    }
    e.next()
  },
  'todos',
  'shopping_items',
)

onRecordUpdate(
  (e) => {
    const room = e.record.getString('room')
    if (room === e.record.original().getString('room')) return e.next()
    const projects = e.record.collection().name === 'projects'
    if (projects && room === '') return e.next()
    const field = projects ? 'project' : 'recurring_task'
    const linked = projects ? ['todos', 'shopping_items'] : ['todos']
    e.app.runInTransaction((txApp) => {
      e.app = txApp
      e.next()
      for (const collection of linked) {
        const records = txApp.findRecordsByFilter(collection, `${field} = {:id}`, '', 0, 0, {
          id: e.record.id,
        })
        for (const record of records) {
          record.set('room', room)
          txApp.save(record)
        }
      }
    })
  },
  'projects',
  'recurring_tasks',
)
