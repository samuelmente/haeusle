/// <reference path="../pb_data/types.d.ts" />

onRecordValidate((e) => {
  if (e.record.getString('recurring_cost') !== '' && e.record.getInt('cost') !== 0) {
    throw new BadRequestError('A task with a cost has no amount of its own', {
      cost: new ValidationError('cost_linked', 'Empty with a cost'),
    })
  }
  e.next()
}, 'recurring_tasks')
