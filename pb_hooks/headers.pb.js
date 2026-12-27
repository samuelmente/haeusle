/// <reference path="../pb_data/types.d.ts" />

// The API and the admin panel under /_/ keep the headers of PocketBase
routerUse((e) => {
  if (!/^\/(api|_)(\/|$)/.test(e.request.url.path)) {
    // Each handler runs in its own VM, a require at the top would be missing here
    const headers = require(`${__hooks}/headers.json`)
    for (const [name, value] of Object.entries(headers)) e.response.header().set(name, value)
  }
  return e.next()
})
