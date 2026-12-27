/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    users.listRule = '@request.auth.id != ""'
    users.viewRule = '@request.auth.id != ""'
    users.createRule = null
    users.updateRule = 'id = @request.auth.id'
    users.deleteRule = null

    users.fields.removeByName('avatar')
    users.fields.add(
      new TextField({ name: 'initials', required: true, min: 1, max: 2 }),
      new SelectField({
        name: 'tone',
        required: true,
        maxSelect: 1,
        values: ['brick', 'sky', 'honey', 'sage', 'berry', 'linen'],
      }),
      new TextField({ name: 'notify_time', pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$' }),
      new SelectField({
        name: 'notify_types',
        maxSelect: 9,
        values: [
          'todos',
          'bins',
          'maintenance',
          'deadlines',
          'deliveries',
          'garden',
          'frost',
          'backup',
          'weekly',
        ],
      }),
      new SelectField({
        name: 'look',
        maxSelect: 1,
        values: ['house', 'midnight', 'seventies', 'bubblegum', 'paper', 'forest'],
      }),
      new SelectField({
        name: 'font',
        maxSelect: 1,
        values: ['bricolage', 'fraunces', 'nunito', 'space_grotesk'],
      }),
    )

    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    users.listRule = 'id = @request.auth.id'
    users.viewRule = 'id = @request.auth.id'
    users.createRule = ''
    users.updateRule = 'id = @request.auth.id'
    users.deleteRule = 'id = @request.auth.id'

    for (const name of ['initials', 'tone', 'notify_time', 'notify_types', 'look', 'font']) {
      users.fields.removeByName(name)
    }
    users.fields.add(
      new FileField({
        name: 'avatar',
        maxSelect: 1,
        mimeTypes: ['image/jpeg', 'image/png', 'image/svg+xml', 'image/gif', 'image/webp'],
      }),
    )

    app.save(users)
  },
)
