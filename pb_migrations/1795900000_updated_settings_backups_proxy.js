/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const settings = app.settings()
    settings.backups.cron = '0 3 * * *'
    settings.backups.cronMaxKeep = 7
    settings.trustedProxy.headers = ['X-Forwarded-For']
    app.save(settings)
  },
  (app) => {
    const settings = app.settings()
    settings.backups.cron = ''
    settings.backups.cronMaxKeep = 3
    settings.trustedProxy.headers = []
    app.save(settings)
  },
)
