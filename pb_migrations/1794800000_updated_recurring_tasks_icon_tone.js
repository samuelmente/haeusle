/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const tasks = app.findCollectionByNameOrId('recurring_tasks')
    tasks.fields.add(
      new SelectField({
        name: 'icon',
        required: true,
        maxSelect: 1,
        values: [
          'wrench',
          'flame',
          'fan',
          'drop',
          'pipe',
          'thermometer',
          'siren',
          'hard-drives',
          'lightning',
          'broom',
          'shower',
          'bed',
          't-shirt',
          'plant',
          'snowflake',
          'fire-extinguisher',
          'washing-machine',
          'package',
          'desk',
          'couch',
          'cooking-pot',
          'fork-knife',
          'door',
          'toilet',
          'bathtub',
          'baby',
          'ladder',
          'sun-horizon',
          'tree',
        ],
      }),
      new SelectField({
        name: 'tone',
        required: true,
        maxSelect: 1,
        values: ['brick', 'sky', 'honey', 'sage', 'berry', 'linen'],
      }),
    )
    app.save(tasks)
    // Required fields left empty would make PocketBase reject every later save, also from jobs
    app.db().newQuery("UPDATE recurring_tasks SET icon = 'wrench', tone = 'sky'").execute()
  },
  (app) => {
    const tasks = app.findCollectionByNameOrId('recurring_tasks')
    tasks.fields.removeByName('icon')
    tasks.fields.removeByName('tone')
    app.save(tasks)
  },
)
