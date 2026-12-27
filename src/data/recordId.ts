const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
// Bytes from here up would make a to d more likely
const limit = 256 - (256 % alphabet.length)

// PocketBase ids are 15 characters from a-z and 0-9
export function newRecordId(): string {
  let id = ''
  while (id.length < 15) {
    for (const byte of crypto.getRandomValues(new Uint8Array(15))) {
      if (byte < limit && id.length < 15) id += alphabet.charAt(byte % alphabet.length)
    }
  }
  return id
}
