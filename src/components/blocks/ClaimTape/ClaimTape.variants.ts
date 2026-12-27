const claimTapeEntrances = ['none', 'stick'] as const

export type ClaimTapeEntrance = (typeof claimTapeEntrances)[number]

const claimTapeExits = ['none', 'peel'] as const

export type ClaimTapeExit = (typeof claimTapeExits)[number]
