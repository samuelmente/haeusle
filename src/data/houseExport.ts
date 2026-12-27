import { readHouse } from './houseRecords'
import { pb } from './pocketbase'

export function exportHouse(now: Date) {
  return readHouse(pb, now)
}
