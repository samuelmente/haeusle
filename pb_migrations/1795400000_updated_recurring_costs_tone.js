/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.add(
      new SelectField({
        name: 'tone',
        required: true,
        maxSelect: 1,
        values: ['brick', 'sky', 'honey', 'sage', 'berry', 'linen'],
      }),
    )
    app.save(costs)
    // Required fields left empty would make PocketBase reject every later save, also from jobs
    app
      .db()
      .newQuery(
        `UPDATE recurring_costs SET tone = CASE
          WHEN icon = 'lightning' THEN 'honey'
          WHEN icon IN ('flame', 'thermometer-hot') THEN 'brick'
          WHEN icon = 'drop' THEN 'sky'
          WHEN icon = 'charging-station' THEN 'sage'
          WHEN category = 'loan' THEN 'berry'
          WHEN category = 'energy' THEN 'honey'
          WHEN category = 'insurance' THEN 'sky'
          WHEN category = 'taxes' THEN 'brick'
          WHEN category = 'maintenance' THEN 'sage'
          ELSE 'linen'
        END`,
      )
      .execute()
  },
  (app) => {
    const costs = app.findCollectionByNameOrId('recurring_costs')
    costs.fields.removeByName('tone')
    app.save(costs)
  },
)
