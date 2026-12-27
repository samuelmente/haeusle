import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { sharedPlaceholder } from '../src/lib/shopping/quickEntry.ts'
import { pagePieces, pageScript } from './pageScript.ts'

const [folder] = process.argv.slice(2)
if (folder === undefined) throw new Error('Usage: npm run shortcut:file -- <folder>')

// A variable in text is a U+FFFC placeholder, its action is keyed by that position
const placeholder = '\uFFFC'

type Variable =
  | { Type: 'ExtensionInput' }
  | { OutputUUID: string; Type: 'ActionOutput'; OutputName: string }

const shortcutInput: Variable = { Type: 'ExtensionInput' }

const actionOutput = (uuid: string, name: string): Variable => ({
  OutputUUID: uuid,
  Type: 'ActionOutput',
  OutputName: name,
})

const attachment = (value: object) => ({
  Value: value,
  WFSerializationType: 'WFTextTokenAttachment',
})

const textAround = (before: string, variable: Variable | undefined, after: string) => ({
  Value: {
    string: variable ? `${before}${placeholder}${after}` : `${before}${after}`,
    attachmentsByRange: variable ? { [`{${before.length}, 1}`]: variable } : {},
  },
  WFSerializationType: 'WFTextTokenString',
})

const text = (string: string, variable?: Variable) => textAround('', variable, string)

const fields = (entries: [string, ReturnType<typeof text>][]) => ({
  Value: {
    WFDictionaryFieldValueItems: entries.map(([key, value]) => ({
      WFItemType: 0,
      WFKey: text(key),
      WFValue: value,
    })),
  },
  WFSerializationType: 'WFDictionaryFieldValue',
})

const action = (identifier: string, parameters: object) => ({
  WFWorkflowActionIdentifier: `is.workflow.actions.${identifier}`,
  WFWorkflowActionParameters: parameters,
})

const question = (index: number, label: string) => ({
  ActionIndex: index,
  Category: 'Parameter',
  ParameterKey: 'WFTextActionText',
  DefaultValue: '',
  Text: label,
})

function workflow(
  glyph: number,
  inputs: string[],
  read: (shortcut: Variable) => object[],
  send: (server: Variable, token: Variable, shortcut: Variable) => object,
) {
  const ids = { server: randomUUID(), identity: randomUUID(), key: randomUUID() }
  const signIn = randomUUID()
  const token = randomUUID()
  const shortcut = randomUUID()
  const server = actionOutput(ids.server, 'Text')
  return {
    WFWorkflowClientVersion: '2607.0.2',
    WFWorkflowMinimumClientVersion: 900,
    WFWorkflowMinimumClientVersionString: '900',
    WFWorkflowIcon: { WFWorkflowIconStartColor: 4282601983, WFWorkflowIconGlyphNumber: glyph },
    WFWorkflowTypes: ['ActionExtension'],
    WFWorkflowInputContentItemClasses: inputs,
    WFWorkflowHasShortcutInputVariables: true,
    WFWorkflowOutputContentItemClasses: [],
    WFQuickActionSurfaces: [],
    WFWorkflowImportQuestions: [
      question(0, 'Adresse deiner App, beginnt mit https:// und endet ohne Schrägstrich'),
      question(1, 'Kennung aus den Einstellungen von Häusle'),
      question(2, 'Schlüssel aus den Einstellungen von Häusle'),
    ],
    WFWorkflowActions: [
      action('gettext', { UUID: ids.server, WFTextActionText: '' }),
      action('gettext', { UUID: ids.identity, WFTextActionText: '' }),
      action('gettext', { UUID: ids.key, WFTextActionText: '' }),
      action('downloadurl', {
        UUID: signIn,
        WFURL: text('/api/collections/shortcuts/auth-with-password', server),
        WFHTTPMethod: 'POST',
        WFHTTPBodyType: 'JSON',
        WFJSONValues: fields([
          ['identity', text('', actionOutput(ids.identity, 'Text'))],
          ['password', text('', actionOutput(ids.key, 'Text'))],
        ]),
      }),
      action('getvalueforkey', {
        UUID: token,
        WFDictionaryKey: 'token',
        WFGetDictionaryValueType: 'Value',
        WFInput: attachment(actionOutput(signIn, 'Inhalte von URL')),
      }),
      action('getvalueforkey', {
        UUID: shortcut,
        WFDictionaryKey: 'record.id',
        WFGetDictionaryValueType: 'Value',
        WFInput: attachment(actionOutput(signIn, 'Inhalte von URL')),
      }),
      // Signed in first, the request needs the id of the shortcut
      ...read(actionOutput(shortcut, 'Wörterbuchwert')),
      send(server, actionOutput(token, 'Wörterbuchwert'), actionOutput(shortcut, 'Wörterbuchwert')),
    ],
  }
}

const itemsUrl = '/api/collections/shopping_items/records'

const page = randomUUID()
const safari = workflow(
  59755,
  ['WFSafariWebPageContentItem'],
  (shortcut) => [
    action('runjavascriptonwebpage', {
      UUID: page,
      WFInput: attachment(shortcutInput),
      WFJavaScript: textAround("var shortcut = '", shortcut, `'\n${pageScript}`),
    }),
  ],
  (server, token) =>
    action('downloadurl', {
      WFURL: text(itemsUrl, server),
      WFHTTPMethod: 'POST',
      WFHTTPBodyType: 'File',
      WFRequestVariable: attachment(actionOutput(page, 'JavaScript-Ergebnis')),
      ShowHeaders: true,
      WFHTTPHeaders: fields([
        ['Authorization', text('', token)],
        ['Content-Type', text('application/json')],
      ]),
    }),
)

const fetched = {
  links: randomUUID(),
  link: randomUUID(),
  page: randomUUID(),
  source: randomUUID(),
  pieces: randomUUID(),
  joined: randomUUID(),
}
const app = workflow(
  61975,
  ['WFURLContentItem', 'WFStringContentItem', 'WFRichTextContentItem'],
  () => [
    action('detect.link', { UUID: fetched.links, WFInput: text('', shortcutInput) }),
    action('getitemfromlist', {
      UUID: fetched.link,
      WFItemSpecifier: 'First Item',
      WFInput: attachment(actionOutput(fetched.links, 'URLs')),
    }),
    action('downloadurl', {
      UUID: fetched.page,
      WFURL: text('', actionOutput(fetched.link, 'Objekt aus Liste')),
      WFHTTPMethod: 'GET',
    }),
    // Named .txt, otherwise Shortcuts converts the source to plain text
    action('setitemname', {
      UUID: fetched.source,
      WFName: 'seite.txt',
      WFInput: attachment(actionOutput(fetched.page, 'Inhalte von URL')),
    }),
    action('text.match', {
      UUID: fetched.pieces,
      WFMatchTextPattern: pagePieces,
      WFMatchTextCaseSensitive: false,
      text: text('', actionOutput(fetched.source, 'Umbenanntes Objekt')),
    }),
    action('text.combine', {
      UUID: fetched.joined,
      text: attachment(actionOutput(fetched.pieces, 'Treffer')),
      WFTextSeparator: 'New Lines',
    }),
  ],
  (server, token, shortcut) =>
    action('downloadurl', {
      WFURL: text(itemsUrl, server),
      WFHTTPMethod: 'POST',
      WFHTTPBodyType: 'JSON',
      WFJSONValues: fields([
        ['title', text(sharedPlaceholder)],
        ['link', text('')],
        ['status', text('to_buy')],
        ['quantity', text('1')],
        ['page_data', text('', shortcutInput)],
        ['page_html', text('', actionOutput(fetched.joined, 'Kombinierter Text'))],
        ['shortcut', text('', shortcut)],
      ]),
      ShowHeaders: true,
      WFHTTPHeaders: fields([['Authorization', text('', token)]]),
    }),
)

// shortcuts sign reports a missing folder as a missing file
mkdirSync(folder, { recursive: true })
const work = mkdtempSync(join(tmpdir(), 'haeusle-shortcut-'))
for (const [name, shortcut] of [
  ['Ins Häusle', safari],
  ['Ins Häusle aus App', app],
] as const) {
  const json = join(work, `${name}.json`)
  const unsigned = join(work, `${name}.unsigned.shortcut`)
  const output = join(folder, `${name}.shortcut`)
  writeFileSync(json, JSON.stringify(shortcut))
  execFileSync('plutil', ['-convert', 'binary1', json, '-o', unsigned])
  execFileSync('shortcuts', ['sign', '--mode', 'anyone', '--input', unsigned, '--output', output])
  console.log(`Signed shortcut written to ${output}`)
}
