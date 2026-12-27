/// <reference path="../pb_data/types.d.ts" />

function showEmails(app, visible) {
  for (const user of app.findAllRecords('users')) {
    user.setEmailVisibility(visible)
    app.save(user)
  }
}

migrate(
  (app) => showEmails(app, true),
  (app) => showEmails(app, false),
)
