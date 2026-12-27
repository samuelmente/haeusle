export const textFieldTypes = [
  'text',
  'email',
  'url',
  'code',
  'decimal',
  'integer',
  'initials',
  'multiline',
] as const

export type TextFieldType = (typeof textFieldTypes)[number]

export const textFieldWidths = ['full', 'short'] as const

export type TextFieldWidth = (typeof textFieldWidths)[number]

export const textFieldHeights = ['short', 'tall'] as const

export type TextFieldHeight = (typeof textFieldHeights)[number]

export const textFieldLabelDisplays = ['visible', 'hidden'] as const

export type TextFieldLabelDisplay = (typeof textFieldLabelDisplays)[number]
