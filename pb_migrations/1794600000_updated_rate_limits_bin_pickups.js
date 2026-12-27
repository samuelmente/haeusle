/// <reference path="../pb_data/types.d.ts" />

// PocketBase counts every request in a batch against *:create
const label = 'bin_pickups:create'

migrate(
  (app) => {
    const settings = app.settings()
    settings.rateLimits.rules = [
      ...settings.rateLimits.rules.filter((rule) => rule.label !== label),
      { label, audience: '@auth', duration: 5, maxRequests: 200 },
    ]
    app.save(settings)
  },
  (app) => {
    const settings = app.settings()
    settings.rateLimits.rules = settings.rateLimits.rules.filter((rule) => rule.label !== label)
    app.save(settings)
  },
)
