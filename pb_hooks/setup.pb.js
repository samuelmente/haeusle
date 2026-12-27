/// <reference path="../pb_data/types.d.ts" />

// No global onServe() in the JSVM, and onBootstrap runs before serve applies the migrations
$app.onServe().bindFunc((e) => {
  if (e.app.countRecords('users') === 0) {
    // Each handler runs in its own VM, the routes below read these from the store
    const firstStart = new DynamicModel({ applied: 0 })
    e.app.db().newQuery('SELECT MIN(applied) AS applied FROM _migrations').one(firstStart)
    e.app.store().set('setupOpenUntil', firstStart.applied / 1000 + 30 * 60 * 1000)
    const code = $security.randomStringWithAlphabet(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')
    e.app.store().set('setupCode', code)
    console.log(
      `Häusle hat noch keine Person. Zum Anlegen diesen Pfad an die Adresse der App hängen: /einrichtung?code=${code.slice(0, 4)}-${code.slice(4)}`,
    )
  }

  const email = $os.getenv('JOBS_EMAIL')
  const password = $os.getenv('JOBS_PASSWORD')
  // With one value missing jobs stops at its own start and names it
  if (email === '' || password === '') return e.next()

  const [found] = e.app.findRecordsByFilter('services', 'email = {:email}', '', 1, 0, { email })
  // A new password also renews the token key and ends the session of jobs
  if (found && found.validatePassword(password)) return e.next()
  const account = found ?? new Record(e.app.findCollectionByNameOrId('services'))
  account.setEmail(email)
  account.setVerified(true)
  account.setPassword(password)
  e.app.save(account)
  return e.next()
})

routerAdd('GET', '/api/setup', (e) => {
  if (e.app.countRecords('users') > 0) return e.json(200, { people: true, codeNeeded: false })
  const openUntil = e.app.store().get('setupOpenUntil') ?? 0
  return e.json(200, { people: false, codeNeeded: Date.now() > openUntil })
})

routerAdd('POST', '/api/setup/first-person', (e) => {
  const body = e.requestInfo().body
  const store = e.app.store()
  if (Date.now() > (store.get('setupOpenUntil') ?? 0)) {
    const code = String(body.code ?? '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
    if (!store.has('setupCode') || !$security.equal(code, store.get('setupCode'))) {
      throw new ForbiddenError('Wrong setup code')
    }
  }

  // users allows both empty for people who only get todos, the first person has to sign in again
  const missing = {}
  for (const field of ['name', 'email']) {
    if (String(body[field] ?? '').trim() === '') {
      missing[field] = { code: 'validation_required', message: 'Cannot be blank.' }
    }
  }
  if (Object.keys(missing).length > 0) throw new BadRequestError('Missing values', missing)

  let person
  // Two requests at once would otherwise both find no one
  e.app.runInTransaction((txApp) => {
    if (txApp.countRecords('users') > 0) throw new ApiError(409, 'People exist already')
    person = new Record(txApp.findCollectionByNameOrId('users'))
    person.load({
      name: body.name,
      initials: body.initials,
      tone: body.tone,
    })
    person.setEmail(body.email)
    person.set('emailVisibility', true)
    person.setPassword(body.password)
    txApp.save(person)
  })
  return $apis.recordAuthResponse(e, person, 'password')
})
