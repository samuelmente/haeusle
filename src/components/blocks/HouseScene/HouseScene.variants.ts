const houseSceneVariants = ['day', 'night', 'winter'] as const

export type HouseSceneVariant = (typeof houseSceneVariants)[number]

const scenePaces = ['full', 'short'] as const

export type ScenePace = (typeof scenePaces)[number]
