export const fieldNoteKinds = ['hint', 'met', 'error'] as const

export type FieldNoteKind = (typeof fieldNoteKinds)[number]
