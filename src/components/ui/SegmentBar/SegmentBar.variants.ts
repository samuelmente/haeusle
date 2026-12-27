export const segmentBarCelebrations = ['confetti', 'none'] as const

export type SegmentBarCelebration = (typeof segmentBarCelebrations)[number]
