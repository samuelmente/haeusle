// The database stores these, never rename
export const paletteTones = ['brick', 'sky', 'honey', 'sage', 'berry', 'linen'] as const
export const statusTones = ['idle', 'planned', 'active', 'done'] as const

export type PaletteTone = (typeof paletteTones)[number]
export type StatusTone = (typeof statusTones)[number]
