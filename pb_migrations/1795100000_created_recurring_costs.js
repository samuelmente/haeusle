/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const select = (name, values, required) => ({
      name,
      type: 'select',
      required,
      maxSelect: 1,
      values,
    })
    const costs = new Collection({
      type: 'base',
      name: 'recurring_costs',
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        select(
          'category',
          ['loan', 'energy', 'insurance', 'taxes', 'waste', 'maintenance', 'other'],
          true,
        ),
        { name: 'amount', type: 'number', required: true, onlyInt: true, min: 0 },
        select('interval', ['monthly', 'quarterly', 'half_yearly', 'yearly'], true),
        { name: 'due_month', type: 'number', onlyInt: true, min: 1, max: 12 },
        { name: 'start_date', type: 'date', required: true },
        { name: 'end_date', type: 'date' },
        { name: 'provider', type: 'text', max: 200 },
        { name: 'contract_number', type: 'text', max: 100 },
        { name: 'contract_end', type: 'date' },
        { name: 'notice_period', type: 'number', onlyInt: true, min: 1 },
        select('notice_unit', ['days', 'weeks', 'months'], false),
        { name: 'renewal_months', type: 'number', onlyInt: true, min: 1 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(costs)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('recurring_costs'))
  },
)
