/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const settings = app.settings()
    settings.batch.enabled = true
    settings.batch.maxRequests = 200
    app.save(settings)
  },
  (app) => {
    const settings = app.settings()
    settings.batch.enabled = false
    settings.batch.maxRequests = 50
    app.save(settings)
  },
)
