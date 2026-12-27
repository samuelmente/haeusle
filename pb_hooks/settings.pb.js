/// <reference path="../pb_data/types.d.ts" />

onRecordValidate((e) => {
  const version = e.record.getString('latest_version')
  // Only a new version is checked, so an old one never blocks other changes
  const changed = version !== e.record.original().getString('latest_version')
  if (changed && version !== '' && !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new BadRequestError('The version does not fit', {
      latest_version: new ValidationError('not_a_version', 'Like 1.2.3'),
    })
  }
  e.next()
}, 'settings')
