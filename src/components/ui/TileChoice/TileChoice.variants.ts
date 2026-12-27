export const tileChoiceOptionLabels = ['visible', 'hidden'] as const

export type TileChoiceOptionLabel = (typeof tileChoiceOptionLabels)[number]

export const tileChoiceLooks = ['framed', 'bare', 'icon'] as const

export type TileChoiceLook = (typeof tileChoiceLooks)[number]
