export const companionPoses = [
  'stand',
  'walk',
  'search',
  'wave',
  'peek',
  'hang',
  'climb',
  'shrug',
  'sit',
] as const

export type CompanionPose = (typeof companionPoses)[number]

const companionItems = ['none', 'lamp'] as const

export type CompanionItem = (typeof companionItems)[number]

export const companionAnimals = ['teddy', 'cat'] as const

export type CompanionAnimal = (typeof companionAnimals)[number]

export const companionNames = {
  teddy: 'Teddy',
  cat: 'Katze',
} satisfies Record<CompanionAnimal, string>
