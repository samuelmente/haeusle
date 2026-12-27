/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const person = '@request.auth.id != "" && @request.auth.collectionName != "shortcuts"'
    const relation = (name, collection) => ({
      name,
      type: 'relation',
      collectionId: app.findCollectionByNameOrId(collection).id,
      maxSelect: 1,
      cascadeDelete: false,
    })
    const projects = new Collection({
      type: 'base',
      name: 'projects',
      listRule: person,
      viewRule: person,
      createRule: person,
      updateRule: person,
      deleteRule: person,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        relation('room', 'rooms'),
        {
          name: 'category',
          type: 'select',
          maxSelect: 1,
          values: ['renovation', 'maintenance', 'purchase', 'garden'],
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['idea', 'planned', 'active', 'done'],
        },
        relation('assignee', 'users'),
        { name: 'planned_start', type: 'date' },
        { name: 'planned_end', type: 'date' },
        { name: 'actual_start', type: 'date' },
        { name: 'actual_end', type: 'date' },
        { name: 'planned_cost', type: 'number', onlyInt: true, min: 0 },
        {
          name: 'priority',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['high', 'medium', 'low'],
        },
        { name: 'notes', type: 'text', max: 2000 },
        {
          name: 'icon',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: [
            'house',
            'stack',
            'paint-roller',
            'paint-brush',
            'wall',
            'hammer',
            'wrench',
            'ladder',
            'hard-hat',
            'ruler',
            'bathtub',
            'shower',
            'toilet',
            'cooking-pot',
            'couch',
            'armchair',
            'bed',
            'lamp',
            'door',
            'garage',
            'warehouse',
            'solar-panel',
            'charging-station',
            'lightning',
            'thermometer',
            'flame',
            'drop',
            'siren',
            'plant',
            'tree',
          ],
        },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(projects)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('projects'))
  },
)
