/// <reference path="../pb_data/types.d.ts" />

onRecordValidate((e) => {
  const record = e.record
  const errors = {}
  const monthly = record.getString('interval') === 'monthly'
  // An empty number is 0
  const dueMonth = record.getInt('due_month') !== 0
  if (monthly && dueMonth) {
    errors.due_month = new ValidationError('due_month_monthly', 'Empty for a monthly cost')
  } else if (!monthly && !dueMonth) {
    errors.due_month = new ValidationError('due_month_missing', 'Needed unless monthly')
  }
  const period = record.getInt('notice_period') !== 0
  const unit = record.getString('notice_unit') !== ''
  if (period && !unit) {
    errors.notice_unit = new ValidationError('notice_unit_missing', 'Needed with a notice period')
  } else if (unit && !period) {
    errors.notice_period = new ValidationError('notice_period_missing', 'Needed with a unit')
  }
  const end = record.getString('end_date')
  // Both are stored at noon UTC, so the strings compare like the days
  if (end !== '' && end < record.getString('start_date')) {
    errors.end_date = new ValidationError('end_before_start', 'Not before the start')
  }
  let replaced = record.getString('replaces')
  while (replaced !== '' && replaced !== record.id) {
    const [found] = e.app.findRecordsByIds('recurring_costs', [replaced])
    replaced = found ? found.getString('replaces') : ''
  }
  if (replaced !== '') {
    errors.replaces = new ValidationError('replaces_cycle', 'Leads back to this cost')
  }
  if (Object.keys(errors).length > 0) {
    throw new BadRequestError('The fields of the cost do not fit together', errors)
  }
  e.next()
}, 'recurring_costs')
