/// <reference path="../pb_data/types.d.ts" />

// An import creates all its titles and new bins in one batch, *:create allows 20 in 5 seconds
const labels = ['bin_titles:create', 'bins:create']

migrate(
  (app) => {
    const settings = app.settings()
    settings.rateLimits.rules = [
      ...settings.rateLimits.rules.filter((rule) => !labels.includes(rule.label)),
      ...labels.map((label) => ({ label, audience: '@auth', duration: 5, maxRequests: 200 })),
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
