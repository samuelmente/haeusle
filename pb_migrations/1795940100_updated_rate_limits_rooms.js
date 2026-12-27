/// <reference path="../pb_data/types.d.ts" />

// A house template creates up to 18 rooms and floors at once, *:create allows 20 in 5 seconds
const labels = ['rooms:create', 'floors:create']

migrate(
  (app) => {
    const settings = app.settings()
    settings.rateLimits.rules = [
      ...settings.rateLimits.rules.filter((rule) => !labels.includes(rule.label)),
      ...labels.map((label) => ({ label, audience: '@auth', duration: 5, maxRequests: 100 })),
    ]
    app.save(settings)
  },
  (app) => {
    const settings = app.settings()
    settings.rateLimits.rules = settings.rateLimits.rules.filter(
      (rule) => !labels.includes(rule.label),
    )
    app.save(settings)
  },
)
