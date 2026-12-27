/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.fields.add(
      new SelectField({
        name: 'house_type',
        maxSelect: 1,
        values: ['terraced', 'detached', 'apartment'],
      }),
    )
    app.save(settings)
  },
  (app) => {
    const settings = app.findCollectionByNameOrId('settings')
    settings.fields.removeByName('house_type')
    app.save(settings)
  },
)
