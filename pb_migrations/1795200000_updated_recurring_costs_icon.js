/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.add(
      new SelectField({
        name: 'icon',
        required: true,
        maxSelect: 1,
        values: [
          'bank',
          'lightning',
          'flame',
          'thermometer-hot',
          'gas-can',
          'charging-station',
          'drop',
          'shield-check',
          'house',
          'couch',
          'umbrella',
          'receipt',
          'trash',
          'wrench',
          'broom',
          'fan',
          'coins',
          'wifi-high',
          'television-simple',
        ],
      }),
    )
    app.save(costs)
    // Required fields left empty would make PocketBase reject every later save, also from jobs
    app
      .db()
      .newQuery(
        `UPDATE recurring_costs SET icon = CASE category
          WHEN 'loan' THEN 'bank'
          WHEN 'energy' THEN 'lightning'
          WHEN 'insurance' THEN 'shield-check'
          WHEN 'taxes' THEN 'receipt'
          WHEN 'waste' THEN 'trash'
          WHEN 'maintenance' THEN 'wrench'
          ELSE 'coins'
        END`,
      )
      .execute()
  },
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.removeByName('icon')
    app.save(costs)
  },
)
