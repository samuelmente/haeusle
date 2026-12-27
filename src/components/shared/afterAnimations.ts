export async function afterAnimations(
  element: Element | null,
  options?: GetAnimationsOptions,
): Promise<void> {
  const running = element?.getAnimations(options) ?? []
  await Promise.allSettled(running.map((animation) => animation.finished))
}
